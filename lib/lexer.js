import _later from 'isotropic-later';
import _make from 'isotropic-make';

export default _make('Lexer', {
    getTransformStream () {
        let index = 0,
            lineBeginIndex = 0,
            lineIndex = 0,
            remainder = '';

        return new TransformStream({
            flush: async controller => {
                if (remainder) {
                    for (const token of this.lex({
                        complete: true,
                        index,
                        lineBeginIndex,
                        lineIndex,
                        text: remainder
                    })) {
                        if (controller.desiredSize <= 0) {
                            await _later.soon();
                        }

                        controller.enqueue(token);
                    }
                }
            },
            transform: async (chunk, controller) => {
                if (typeof chunk === 'string') {
                    if (remainder) {
                        chunk = `${remainder}${chunk}`;
                        remainder = '';
                    }

                    const lex = this.lex({
                        complete: false,
                        index,
                        lineBeginIndex,
                        lineIndex,
                        text: chunk
                    });

                    while (true) {
                        const result = lex.next();

                        if (result.done) {
                            ({
                                index,
                                lineBeginIndex,
                                lineIndex,
                                remainder
                            } = result.value);

                            break;
                        }

                        if (controller.desiredSize <= 0) {
                            await _later.soon();
                        }

                        controller.enqueue(result.value);
                    }
                }
            }
        });
    },
    * lex ({
        complete = true,
        index = 0,
        lineBeginIndex = 0,
        lineIndex = 0,
        text
    }) {
        const trackLineEndings = (lexeme, lexemeIndex) => {
            if (this._lineEnding) {
                let lineEndingIndex = lexeme.indexOf(this._lineEnding);

                while (lineEndingIndex !== -1) {
                    const nextLineBeginLexemeIndex = lineEndingIndex + this._lineEnding.length;

                    lineBeginIndex = lexemeIndex + nextLineBeginLexemeIndex;
                    lineEndingIndex = lexeme.indexOf(this._lineEnding, nextLineBeginLexemeIndex);
                    lineIndex += 1;
                }
            }
        };

        let lexIndex = 0,
            remainder;

        if (this._lexRegex) {
            const stopLexIndex = complete ?
                text.length :
                text.length - this._maximumLexemeLength + 1;

            for (const match of text.matchAll(this._lexRegex)) {
                if (match.index >= stopLexIndex) {
                    break;
                }

                const lexeme = match[1],
                    lexemeIndex = index + match.index;

                if (lexIndex !== match.index) {
                    const inBetweenIndex = index + lexIndex,
                        inBetweenLexeme = text.slice(lexIndex, match.index);

                    yield {
                        columnIndex: inBetweenIndex - lineBeginIndex,
                        index: inBetweenIndex,
                        lexeme: inBetweenLexeme,
                        lineIndex
                    };

                    trackLineEndings(inBetweenLexeme, inBetweenIndex);
                }

                yield {
                    columnIndex: lexemeIndex - lineBeginIndex,
                    index: lexemeIndex,
                    lexeme,
                    lineIndex
                };

                trackLineEndings(lexeme, lexemeIndex);

                lexIndex = match.index + lexeme.length;
            }
        }

        if (lexIndex < text.length) {
            if (complete) {
                const trailingIndex = index + lexIndex,
                    trailingLexeme = text.slice(lexIndex);

                yield {
                    columnIndex: trailingIndex - lineBeginIndex,
                    index: trailingIndex,
                    lexeme: trailingLexeme,
                    lineIndex
                };

                trackLineEndings(trailingLexeme, trailingIndex);

                lexIndex = text.length;
            } else {
                remainder = text.slice(lexIndex);
            }
        }

        return {
            index: index + lexIndex,
            lineBeginIndex,
            lineIndex,
            remainder
        };
    },
    _init ({
        lexicon = [],
        lineEnding = '\n'
    } = {}) {
        lexicon = lexicon.filter(lexeme => typeof lexeme === 'string' && lexeme.length).sort((a, b) => b.length - a.length);

        const maximumLexemeLength = lexicon[0]?.length ?? 0;

        this._lexRegex = maximumLexemeLength ?
            new RegExp(`((?:${lexicon.map(lexeme => RegExp.escape(lexeme)).join(')|(?:')}))`, 'gv') :
            null;

        this._lineEnding = lineEnding;

        this._maximumLexemeLength = maximumLexemeLength;

        return this;
    }
});
