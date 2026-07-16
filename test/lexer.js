import _chai from 'isotropic-dev-dependencies/lib/chai.js';
import _fs from 'fs-extra';
import _Lexer from '../lib/lexer.js';
import _stream from 'node:stream';
import _test from 'node:test';

const _chunk = (text, size) => {
        const chunks = [];

        for (let offset = 0; offset < text.length; offset += size) {
            chunks.push(text.slice(offset, offset + size));
        }

        return chunks;
    },
    _streamTokens = async (transformStream, chunks) => {
        const tokens = [];

        await new ReadableStream({
            start (controller) {
                for (const chunk of chunks) {
                    controller.enqueue(chunk);
                }

                controller.close();
            }
        }).pipeThrough(transformStream).pipeTo(new WritableStream({
            write (token) {
                tokens.push(token);
            }
        }));

        return tokens;
    };

_test.describe('isotropic-lexer', () => {
    _test.it('should constructor Lexer instances', () => {
        _chai.expect(_Lexer).to.be.a('function');
        _chai.expect(_Lexer).to.have.property('name').that.equals('Lexer');

        const lexer = new _Lexer();

        _chai.expect(lexer).to.be.an.instanceOf(_Lexer);
        _chai.expect(lexer).to.have.property('getTransformStream').that.is.a('function');
        _chai.expect(lexer).to.have.property('lex').that.is.a('function');
    });

    _test.it('should be a factory function', () => {
        const lexer = _Lexer();

        _chai.expect(lexer).to.be.an.instanceOf(_Lexer);
        _chai.expect(lexer).to.have.property('getTransformStream').that.is.a('function');
        _chai.expect(lexer).to.have.property('lex').that.is.a('function');
    });

    _test.it('should lex text', () => {
        const tokens = [];

        for (const token of _Lexer({
            lexicon: [
                'a',
                'e',
                'i',
                'o',
                'u'
            ]
        }).lex({
            text: 'abcdefghijklmnopqrstuvwxyz'
        })) {
            tokens.push(token);
        }

        _chai.expect(tokens).to.deep.equal([{
            columnIndex: 0,
            index: 0,
            lexeme: 'a',
            lineIndex: 0
        }, {
            columnIndex: 1,
            index: 1,
            lexeme: 'bcd',
            lineIndex: 0
        }, {
            columnIndex: 4,
            index: 4,
            lexeme: 'e',
            lineIndex: 0
        }, {
            columnIndex: 5,
            index: 5,
            lexeme: 'fgh',
            lineIndex: 0
        }, {
            columnIndex: 8,
            index: 8,
            lexeme: 'i',
            lineIndex: 0
        }, {
            columnIndex: 9,
            index: 9,
            lexeme: 'jklmn',
            lineIndex: 0
        }, {
            columnIndex: 14,
            index: 14,
            lexeme: 'o',
            lineIndex: 0
        }, {
            columnIndex: 15,
            index: 15,
            lexeme: 'pqrst',
            lineIndex: 0
        }, {
            columnIndex: 20,
            index: 20,
            lexeme: 'u',
            lineIndex: 0
        }, {
            columnIndex: 21,
            index: 21,
            lexeme: 'vwxyz',
            lineIndex: 0
        }]);
    });

    _test.it('should handle lexemes that are a superset of other lexemes', async () => {
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFG'.split(''),
            tokens = [];

        for (const token of _Lexer({
            lexicon: alphabet.slice(0, 26).reduce((lexicon, character, index) => {
                for (let i = 1; i <= 8; i += 1) {
                    const fragment = alphabet.slice(index, index + i).join('');

                    lexicon.push(fragment, fragment.toLowerCase());
                }

                return lexicon;
            }, [])
        }).lex({
            text: await _fs.readFile(`${import.meta.dirname}/documents/alphabet.txt`, 'utf8')
        })) {
            tokens.push(token);
        }

        _chai.expect(tokens).to.deep.equal([{
            columnIndex: 0,
            index: 0,
            lexeme: 'ab',
            lineIndex: 0
        }, {
            columnIndex: 2,
            index: 2,
            lexeme: 'ABCD',
            lineIndex: 0
        }, {
            columnIndex: 6,
            index: 6,
            lexeme: 'abcdef',
            lineIndex: 0
        }, {
            columnIndex: 12,
            index: 12,
            lexeme: 'ABCDEFGH',
            lineIndex: 0
        }, {
            columnIndex: 20,
            index: 20,
            lexeme: 'abcdefgh',
            lineIndex: 0
        }, {
            columnIndex: 28,
            index: 28,
            lexeme: 'ij',
            lineIndex: 0
        }, {
            columnIndex: 30,
            index: 30,
            lexeme: '\n',
            lineIndex: 0
        }, {
            columnIndex: 0,
            index: 31,
            lexeme: 'CD',
            lineIndex: 1
        }, {
            columnIndex: 2,
            index: 33,
            lexeme: 'efgh',
            lineIndex: 1
        }, {
            columnIndex: 6,
            index: 37,
            lexeme: 'GHIJKL',
            lineIndex: 1
        }, {
            columnIndex: 12,
            index: 43,
            lexeme: 'ijklmnop',
            lineIndex: 1
        }, {
            columnIndex: 20,
            index: 51,
            lexeme: 'KLMNOPQR',
            lineIndex: 1
        }, {
            columnIndex: 28,
            index: 59,
            lexeme: 'ST',
            lineIndex: 1
        }, {
            columnIndex: 30,
            index: 61,
            lexeme: '\n',
            lineIndex: 1
        }, {
            columnIndex: 0,
            index: 62,
            lexeme: 'ef',
            lineIndex: 2
        }, {
            columnIndex: 2,
            index: 64,
            lexeme: 'IJKL',
            lineIndex: 2
        }, {
            columnIndex: 6,
            index: 68,
            lexeme: 'mnopqr',
            lineIndex: 2
        }, {
            columnIndex: 12,
            index: 74,
            lexeme: 'QRSTUVWX',
            lineIndex: 2
        }, {
            columnIndex: 20,
            index: 82,
            lexeme: 'uvwxyzab',
            lineIndex: 2
        }, {
            columnIndex: 28,
            index: 90,
            lexeme: 'cd',
            lineIndex: 2
        }, {
            columnIndex: 30,
            index: 92,
            lexeme: '\n',
            lineIndex: 2
        }, {
            columnIndex: 0,
            index: 93,
            lexeme: 'GH',
            lineIndex: 3
        }, {
            columnIndex: 2,
            index: 95,
            lexeme: 'mnop',
            lineIndex: 3
        }, {
            columnIndex: 6,
            index: 99,
            lexeme: 'STUVWX',
            lineIndex: 3
        }, {
            columnIndex: 12,
            index: 105,
            lexeme: 'yzabcdef',
            lineIndex: 3
        }, {
            columnIndex: 20,
            index: 113,
            lexeme: 'EFGHIJKL',
            lineIndex: 3
        }, {
            columnIndex: 28,
            index: 121,
            lexeme: 'MN',
            lineIndex: 3
        }, {
            columnIndex: 30,
            index: 123,
            lexeme: '\n',
            lineIndex: 3
        }, {
            columnIndex: 0,
            index: 124,
            lexeme: 'ij',
            lineIndex: 4
        }, {
            columnIndex: 2,
            index: 126,
            lexeme: 'QRST',
            lineIndex: 4
        }, {
            columnIndex: 6,
            index: 130,
            lexeme: 'yzabcd',
            lineIndex: 4
        }, {
            columnIndex: 12,
            index: 136,
            lexeme: 'GHIJKLMN',
            lineIndex: 4
        }, {
            columnIndex: 20,
            index: 144,
            lexeme: 'opqrstuv',
            lineIndex: 4
        }, {
            columnIndex: 28,
            index: 152,
            lexeme: 'wx',
            lineIndex: 4
        }, {
            columnIndex: 30,
            index: 154,
            lexeme: '\n',
            lineIndex: 4
        }, {
            columnIndex: 0,
            index: 155,
            lexeme: 'KL',
            lineIndex: 5
        }, {
            columnIndex: 2,
            index: 157,
            lexeme: 'uvwx',
            lineIndex: 5
        }, {
            columnIndex: 6,
            index: 161,
            lexeme: 'EFGHIJ',
            lineIndex: 5
        }, {
            columnIndex: 12,
            index: 167,
            lexeme: 'opqrstuv',
            lineIndex: 5
        }, {
            columnIndex: 20,
            index: 175,
            lexeme: 'YZABCDEF',
            lineIndex: 5
        }, {
            columnIndex: 28,
            index: 183,
            lexeme: 'GH',
            lineIndex: 5
        }, {
            columnIndex: 30,
            index: 185,
            lexeme: '\n',
            lineIndex: 5
        }, {
            columnIndex: 0,
            index: 186,
            lexeme: 'mn',
            lineIndex: 6
        }, {
            columnIndex: 2,
            index: 188,
            lexeme: 'YZAB',
            lineIndex: 6
        }, {
            columnIndex: 6,
            index: 192,
            lexeme: 'klmnop',
            lineIndex: 6
        }, {
            columnIndex: 12,
            index: 198,
            lexeme: 'WXYZABCD',
            lineIndex: 6
        }, {
            columnIndex: 20,
            index: 206,
            lexeme: 'ijklmnop',
            lineIndex: 6
        }, {
            columnIndex: 28,
            index: 214,
            lexeme: 'qr',
            lineIndex: 6
        }, {
            columnIndex: 30,
            index: 216,
            lexeme: '\n',
            lineIndex: 6
        }, {
            columnIndex: 0,
            index: 217,
            lexeme: 'OP',
            lineIndex: 7
        }, {
            columnIndex: 2,
            index: 219,
            lexeme: 'cdef',
            lineIndex: 7
        }, {
            columnIndex: 6,
            index: 223,
            lexeme: 'QRSTUV',
            lineIndex: 7
        }, {
            columnIndex: 12,
            index: 229,
            lexeme: 'efghijkl',
            lineIndex: 7
        }, {
            columnIndex: 20,
            index: 237,
            lexeme: 'STUVWXYZ',
            lineIndex: 7
        }, {
            columnIndex: 28,
            index: 245,
            lexeme: 'AB',
            lineIndex: 7
        }, {
            columnIndex: 30,
            index: 247,
            lexeme: '\n',
            lineIndex: 7
        }, {
            columnIndex: 0,
            index: 248,
            lexeme: 'qr',
            lineIndex: 8
        }, {
            columnIndex: 2,
            index: 250,
            lexeme: 'GHIJ',
            lineIndex: 8
        }, {
            columnIndex: 6,
            index: 254,
            lexeme: 'wxyzab',
            lineIndex: 8
        }, {
            columnIndex: 12,
            index: 260,
            lexeme: 'MNOPQRST',
            lineIndex: 8
        }, {
            columnIndex: 20,
            index: 268,
            lexeme: 'cdefghij',
            lineIndex: 8
        }, {
            columnIndex: 28,
            index: 276,
            lexeme: 'kl',
            lineIndex: 8
        }, {
            columnIndex: 30,
            index: 278,
            lexeme: '\n',
            lineIndex: 8
        }, {
            columnIndex: 0,
            index: 279,
            lexeme: 'ST',
            lineIndex: 9
        }, {
            columnIndex: 2,
            index: 281,
            lexeme: 'klmn',
            lineIndex: 9
        }, {
            columnIndex: 6,
            index: 285,
            lexeme: 'CDEFGH',
            lineIndex: 9
        }, {
            columnIndex: 12,
            index: 291,
            lexeme: 'uvwxyzab',
            lineIndex: 9
        }, {
            columnIndex: 20,
            index: 299,
            lexeme: 'MNOPQRST',
            lineIndex: 9
        }, {
            columnIndex: 28,
            index: 307,
            lexeme: 'UV',
            lineIndex: 9
        }, {
            columnIndex: 30,
            index: 309,
            lexeme: '\n',
            lineIndex: 9
        }, {
            columnIndex: 0,
            index: 310,
            lexeme: 'uv',
            lineIndex: 10
        }, {
            columnIndex: 2,
            index: 312,
            lexeme: 'OPQR',
            lineIndex: 10
        }, {
            columnIndex: 6,
            index: 316,
            lexeme: 'ijklmn',
            lineIndex: 10
        }, {
            columnIndex: 12,
            index: 322,
            lexeme: 'CDEFGHIJ',
            lineIndex: 10
        }, {
            columnIndex: 20,
            index: 330,
            lexeme: 'wxyzabcd',
            lineIndex: 10
        }, {
            columnIndex: 28,
            index: 338,
            lexeme: 'ef',
            lineIndex: 10
        }, {
            columnIndex: 30,
            index: 340,
            lexeme: '\n',
            lineIndex: 10
        }, {
            columnIndex: 0,
            index: 341,
            lexeme: 'WX',
            lineIndex: 11
        }, {
            columnIndex: 2,
            index: 343,
            lexeme: 'stuv',
            lineIndex: 11
        }, {
            columnIndex: 6,
            index: 347,
            lexeme: 'OPQRST',
            lineIndex: 11
        }, {
            columnIndex: 12,
            index: 353,
            lexeme: 'klmnopqr',
            lineIndex: 11
        }, {
            columnIndex: 20,
            index: 361,
            lexeme: 'GHIJKLMN',
            lineIndex: 11
        }, {
            columnIndex: 28,
            index: 369,
            lexeme: 'OP',
            lineIndex: 11
        }, {
            columnIndex: 30,
            index: 371,
            lexeme: '\n',
            lineIndex: 11
        }, {
            columnIndex: 0,
            index: 372,
            lexeme: 'yz',
            lineIndex: 12
        }, {
            columnIndex: 2,
            index: 374,
            lexeme: 'WXYZ',
            lineIndex: 12
        }, {
            columnIndex: 6,
            index: 378,
            lexeme: 'uvwxyz',
            lineIndex: 12
        }, {
            columnIndex: 12,
            index: 384,
            lexeme: 'STUVWXYZ',
            lineIndex: 12
        }, {
            columnIndex: 20,
            index: 392,
            lexeme: 'qrstuvwx',
            lineIndex: 12
        }, {
            columnIndex: 28,
            index: 400,
            lexeme: 'yz',
            lineIndex: 12
        }, {
            columnIndex: 30,
            index: 402,
            lexeme: '\n',
            lineIndex: 12
        }]);
    });

    _test.it('should allow symbols in the lexicon', () => {
        const stringWithSymbols = '!"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~',

            lexicon = stringWithSymbols.split(''),
            tokens = [];

        for (const token of _Lexer({
            lexicon
        }).lex({
            text: stringWithSymbols
        })) {
            tokens.push(token);
        }

        _chai.expect(tokens).to.deep.equal(lexicon.map((lexeme, index) => ({
            columnIndex: index,
            index,
            lexeme,
            lineIndex: 0
        })));
    });

    _test.it('should provide a transform stream', async () => {
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFG'.split(''),
            tokens = [];

        await _stream.Readable.toWeb(_fs.createReadStream(`${import.meta.dirname}/documents/alphabet.txt`)).pipeThrough(new TextDecoderStream('utf-8')).pipeThrough(_Lexer({
            lexicon: alphabet.slice(0, 26).reduce((lexicon, character, index) => {
                for (let i = 1; i <= 8; i += 1) {
                    const fragment = alphabet.slice(index, index + i).join('');

                    lexicon.push(fragment, fragment.toLowerCase());
                }

                return lexicon;
            }, [])
        }).getTransformStream()).pipeTo(new WritableStream({
            write (token) {
                tokens.push(token);
            }
        }, {
            highWaterMark: 9999999999
        }));

        _chai.expect(tokens).to.deep.equal([{
            columnIndex: 0,
            index: 0,
            lexeme: 'ab',
            lineIndex: 0
        }, {
            columnIndex: 2,
            index: 2,
            lexeme: 'ABCD',
            lineIndex: 0
        }, {
            columnIndex: 6,
            index: 6,
            lexeme: 'abcdef',
            lineIndex: 0
        }, {
            columnIndex: 12,
            index: 12,
            lexeme: 'ABCDEFGH',
            lineIndex: 0
        }, {
            columnIndex: 20,
            index: 20,
            lexeme: 'abcdefgh',
            lineIndex: 0
        }, {
            columnIndex: 28,
            index: 28,
            lexeme: 'ij',
            lineIndex: 0
        }, {
            columnIndex: 30,
            index: 30,
            lexeme: '\n',
            lineIndex: 0
        }, {
            columnIndex: 0,
            index: 31,
            lexeme: 'CD',
            lineIndex: 1
        }, {
            columnIndex: 2,
            index: 33,
            lexeme: 'efgh',
            lineIndex: 1
        }, {
            columnIndex: 6,
            index: 37,
            lexeme: 'GHIJKL',
            lineIndex: 1
        }, {
            columnIndex: 12,
            index: 43,
            lexeme: 'ijklmnop',
            lineIndex: 1
        }, {
            columnIndex: 20,
            index: 51,
            lexeme: 'KLMNOPQR',
            lineIndex: 1
        }, {
            columnIndex: 28,
            index: 59,
            lexeme: 'ST',
            lineIndex: 1
        }, {
            columnIndex: 30,
            index: 61,
            lexeme: '\n',
            lineIndex: 1
        }, {
            columnIndex: 0,
            index: 62,
            lexeme: 'ef',
            lineIndex: 2
        }, {
            columnIndex: 2,
            index: 64,
            lexeme: 'IJKL',
            lineIndex: 2
        }, {
            columnIndex: 6,
            index: 68,
            lexeme: 'mnopqr',
            lineIndex: 2
        }, {
            columnIndex: 12,
            index: 74,
            lexeme: 'QRSTUVWX',
            lineIndex: 2
        }, {
            columnIndex: 20,
            index: 82,
            lexeme: 'uvwxyzab',
            lineIndex: 2
        }, {
            columnIndex: 28,
            index: 90,
            lexeme: 'cd',
            lineIndex: 2
        }, {
            columnIndex: 30,
            index: 92,
            lexeme: '\n',
            lineIndex: 2
        }, {
            columnIndex: 0,
            index: 93,
            lexeme: 'GH',
            lineIndex: 3
        }, {
            columnIndex: 2,
            index: 95,
            lexeme: 'mnop',
            lineIndex: 3
        }, {
            columnIndex: 6,
            index: 99,
            lexeme: 'STUVWX',
            lineIndex: 3
        }, {
            columnIndex: 12,
            index: 105,
            lexeme: 'yzabcdef',
            lineIndex: 3
        }, {
            columnIndex: 20,
            index: 113,
            lexeme: 'EFGHIJKL',
            lineIndex: 3
        }, {
            columnIndex: 28,
            index: 121,
            lexeme: 'MN',
            lineIndex: 3
        }, {
            columnIndex: 30,
            index: 123,
            lexeme: '\n',
            lineIndex: 3
        }, {
            columnIndex: 0,
            index: 124,
            lexeme: 'ij',
            lineIndex: 4
        }, {
            columnIndex: 2,
            index: 126,
            lexeme: 'QRST',
            lineIndex: 4
        }, {
            columnIndex: 6,
            index: 130,
            lexeme: 'yzabcd',
            lineIndex: 4
        }, {
            columnIndex: 12,
            index: 136,
            lexeme: 'GHIJKLMN',
            lineIndex: 4
        }, {
            columnIndex: 20,
            index: 144,
            lexeme: 'opqrstuv',
            lineIndex: 4
        }, {
            columnIndex: 28,
            index: 152,
            lexeme: 'wx',
            lineIndex: 4
        }, {
            columnIndex: 30,
            index: 154,
            lexeme: '\n',
            lineIndex: 4
        }, {
            columnIndex: 0,
            index: 155,
            lexeme: 'KL',
            lineIndex: 5
        }, {
            columnIndex: 2,
            index: 157,
            lexeme: 'uvwx',
            lineIndex: 5
        }, {
            columnIndex: 6,
            index: 161,
            lexeme: 'EFGHIJ',
            lineIndex: 5
        }, {
            columnIndex: 12,
            index: 167,
            lexeme: 'opqrstuv',
            lineIndex: 5
        }, {
            columnIndex: 20,
            index: 175,
            lexeme: 'YZABCDEF',
            lineIndex: 5
        }, {
            columnIndex: 28,
            index: 183,
            lexeme: 'GH',
            lineIndex: 5
        }, {
            columnIndex: 30,
            index: 185,
            lexeme: '\n',
            lineIndex: 5
        }, {
            columnIndex: 0,
            index: 186,
            lexeme: 'mn',
            lineIndex: 6
        }, {
            columnIndex: 2,
            index: 188,
            lexeme: 'YZAB',
            lineIndex: 6
        }, {
            columnIndex: 6,
            index: 192,
            lexeme: 'klmnop',
            lineIndex: 6
        }, {
            columnIndex: 12,
            index: 198,
            lexeme: 'WXYZABCD',
            lineIndex: 6
        }, {
            columnIndex: 20,
            index: 206,
            lexeme: 'ijklmnop',
            lineIndex: 6
        }, {
            columnIndex: 28,
            index: 214,
            lexeme: 'qr',
            lineIndex: 6
        }, {
            columnIndex: 30,
            index: 216,
            lexeme: '\n',
            lineIndex: 6
        }, {
            columnIndex: 0,
            index: 217,
            lexeme: 'OP',
            lineIndex: 7
        }, {
            columnIndex: 2,
            index: 219,
            lexeme: 'cdef',
            lineIndex: 7
        }, {
            columnIndex: 6,
            index: 223,
            lexeme: 'QRSTUV',
            lineIndex: 7
        }, {
            columnIndex: 12,
            index: 229,
            lexeme: 'efghijkl',
            lineIndex: 7
        }, {
            columnIndex: 20,
            index: 237,
            lexeme: 'STUVWXYZ',
            lineIndex: 7
        }, {
            columnIndex: 28,
            index: 245,
            lexeme: 'AB',
            lineIndex: 7
        }, {
            columnIndex: 30,
            index: 247,
            lexeme: '\n',
            lineIndex: 7
        }, {
            columnIndex: 0,
            index: 248,
            lexeme: 'qr',
            lineIndex: 8
        }, {
            columnIndex: 2,
            index: 250,
            lexeme: 'GHIJ',
            lineIndex: 8
        }, {
            columnIndex: 6,
            index: 254,
            lexeme: 'wxyzab',
            lineIndex: 8
        }, {
            columnIndex: 12,
            index: 260,
            lexeme: 'MNOPQRST',
            lineIndex: 8
        }, {
            columnIndex: 20,
            index: 268,
            lexeme: 'cdefghij',
            lineIndex: 8
        }, {
            columnIndex: 28,
            index: 276,
            lexeme: 'kl',
            lineIndex: 8
        }, {
            columnIndex: 30,
            index: 278,
            lexeme: '\n',
            lineIndex: 8
        }, {
            columnIndex: 0,
            index: 279,
            lexeme: 'ST',
            lineIndex: 9
        }, {
            columnIndex: 2,
            index: 281,
            lexeme: 'klmn',
            lineIndex: 9
        }, {
            columnIndex: 6,
            index: 285,
            lexeme: 'CDEFGH',
            lineIndex: 9
        }, {
            columnIndex: 12,
            index: 291,
            lexeme: 'uvwxyzab',
            lineIndex: 9
        }, {
            columnIndex: 20,
            index: 299,
            lexeme: 'MNOPQRST',
            lineIndex: 9
        }, {
            columnIndex: 28,
            index: 307,
            lexeme: 'UV',
            lineIndex: 9
        }, {
            columnIndex: 30,
            index: 309,
            lexeme: '\n',
            lineIndex: 9
        }, {
            columnIndex: 0,
            index: 310,
            lexeme: 'uv',
            lineIndex: 10
        }, {
            columnIndex: 2,
            index: 312,
            lexeme: 'OPQR',
            lineIndex: 10
        }, {
            columnIndex: 6,
            index: 316,
            lexeme: 'ijklmn',
            lineIndex: 10
        }, {
            columnIndex: 12,
            index: 322,
            lexeme: 'CDEFGHIJ',
            lineIndex: 10
        }, {
            columnIndex: 20,
            index: 330,
            lexeme: 'wxyzabcd',
            lineIndex: 10
        }, {
            columnIndex: 28,
            index: 338,
            lexeme: 'ef',
            lineIndex: 10
        }, {
            columnIndex: 30,
            index: 340,
            lexeme: '\n',
            lineIndex: 10
        }, {
            columnIndex: 0,
            index: 341,
            lexeme: 'WX',
            lineIndex: 11
        }, {
            columnIndex: 2,
            index: 343,
            lexeme: 'stuv',
            lineIndex: 11
        }, {
            columnIndex: 6,
            index: 347,
            lexeme: 'OPQRST',
            lineIndex: 11
        }, {
            columnIndex: 12,
            index: 353,
            lexeme: 'klmnopqr',
            lineIndex: 11
        }, {
            columnIndex: 20,
            index: 361,
            lexeme: 'GHIJKLMN',
            lineIndex: 11
        }, {
            columnIndex: 28,
            index: 369,
            lexeme: 'OP',
            lineIndex: 11
        }, {
            columnIndex: 30,
            index: 371,
            lexeme: '\n',
            lineIndex: 11
        }, {
            columnIndex: 0,
            index: 372,
            lexeme: 'yz',
            lineIndex: 12
        }, {
            columnIndex: 2,
            index: 374,
            lexeme: 'WXYZ',
            lineIndex: 12
        }, {
            columnIndex: 6,
            index: 378,
            lexeme: 'uvwxyz',
            lineIndex: 12
        }, {
            columnIndex: 12,
            index: 384,
            lexeme: 'STUVWXYZ',
            lineIndex: 12
        }, {
            columnIndex: 20,
            index: 392,
            lexeme: 'qrstuvwx',
            lineIndex: 12
        }, {
            columnIndex: 28,
            index: 400,
            lexeme: 'yz',
            lineIndex: 12
        }, {
            columnIndex: 30,
            index: 402,
            lexeme: '\n',
            lineIndex: 12
        }]);
    });

    _test.it('should produce the same tokens from a chunked stream as from complete text', async () => {
        const scenarios = [{
            lexicon: [
                '\n',
                'ab',
                'abcd',
                'abcde',
                'xy'
            ],
            text: 'ZZabcdeYY\nababcdXxyQ\nabcZ'
        }, {
            lexicon: [
                'ab',
                'xy'
            ],
            text: 'ZZ\nababXY\nxyQ\n'
        }, {
            lexicon: [
                'abcdef'
            ],
            text: 'xxxabcdefyyyabcde'
        }, {
            lexicon: [
                'ab',
                'abcd'
            ],
            text: 'abcabcdab'
        }];

        for (const scenario of scenarios) {
            const lexer = _Lexer({
                    lexicon: scenario.lexicon
                }),
                oneShotTokens = [
                    ...lexer.lex({
                        text: scenario.text
                    })
                ];

            for (const size of [
                1,
                2,
                3,
                5,
                100
            ]) {
                const streamedTokens = await _streamTokens(lexer.getTransformStream(), _chunk(scenario.text, size));

                _chai.expect(streamedTokens).to.be.an('array');
                _chai.expect(streamedTokens, `lexicon ${JSON.stringify(scenario.lexicon)} chunk size ${size}`).to.deep.equal(oneShotTokens);
            }
        }
    });

    _test.it('should not split an unmatched run at a chunk boundary', async () => {
        // The unmatched run 'xxxx' straddles the boundary between the chunks; it must arrive as a single token rather than being split where they meet.
        _chai.expect(await _streamTokens(_Lexer({
            lexicon: [
                'cat'
            ]
        }).getTransformStream(), [
            'xx',
            'xxcat'
        ])).to.deep.equal([{
            columnIndex: 0,
            index: 0,
            lexeme: 'xxxx',
            lineIndex: 0
        }, {
            columnIndex: 4,
            index: 4,
            lexeme: 'cat',
            lineIndex: 0
        }]);
    });

    _test.it('should treat the entire text as a single unmatched token when the lexicon is empty', () => {
        const tokens = [];

        for (const token of _Lexer().lex({
            text: 'ab\ncd'
        })) {
            tokens.push(token);
        }

        _chai.expect(tokens).to.deep.equal([{
            columnIndex: 0,
            index: 0,
            lexeme: 'ab\ncd',
            lineIndex: 0
        }]);
    });

    _test.it('should ignore empty lexemes in the lexicon', () => {
        const tokens = [];

        for (const token of _Lexer({
            lexicon: [
                '',
                ''
            ]
        }).lex({
            text: 'abc'
        })) {
            tokens.push(token);
        }

        _chai.expect(tokens).to.deep.equal([{
            columnIndex: 0,
            index: 0,
            lexeme: 'abc',
            lineIndex: 0
        }]);
    });

    _test.it('should produce no tokens for empty text', () => {
        const tokens = [];

        for (const token of _Lexer({
            lexicon: [
                'a'
            ]
        }).lex({
            text: ''
        })) {
            tokens.push(token);
        }

        _chai.expect(tokens).to.deep.equal([]);
    });

    _test.it('should support a custom multi-character line ending', () => {
        const tokens = [];

        for (const token of _Lexer({
            lexicon: [
                'X'
            ],
            lineEnding: '\r\n'
        }).lex({
            text: 'aa\r\nbbXcc\r\ndd'
        })) {
            tokens.push(token);
        }

        _chai.expect(tokens).to.deep.equal([{
            columnIndex: 0,
            index: 0,
            lexeme: 'aa\r\nbb',
            lineIndex: 0
        }, {
            columnIndex: 2,
            index: 6,
            lexeme: 'X',
            lineIndex: 1
        }, {
            columnIndex: 3,
            index: 7,
            lexeme: 'cc\r\ndd',
            lineIndex: 1
        }]);
    });

    _test.it('should treat the input as a single line when the line ending is disabled', () => {
        const tokens = [];

        for (const token of _Lexer({
            lexicon: [
                'X'
            ],
            lineEnding: ''
        }).lex({
            text: 'a\nbXc\nd'
        })) {
            tokens.push(token);
        }

        _chai.expect(tokens).to.deep.equal([{
            columnIndex: 0,
            index: 0,
            lexeme: 'a\nb',
            lineIndex: 0
        }, {
            columnIndex: 3,
            index: 3,
            lexeme: 'X',
            lineIndex: 0
        }, {
            columnIndex: 4,
            index: 4,
            lexeme: 'c\nd',
            lineIndex: 0
        }]);
    });

    _test.it('should track lines when the line ending is itself a lexeme', () => {
        const tokens = [];

        for (const token of _Lexer({
            lexicon: [
                '\n',
                'b'
            ]
        }).lex({
            text: 'a\nb\nc'
        })) {
            tokens.push(token);
        }

        _chai.expect(tokens).to.deep.equal([{
            columnIndex: 0,
            index: 0,
            lexeme: 'a',
            lineIndex: 0
        }, {
            columnIndex: 1,
            index: 1,
            lexeme: '\n',
            lineIndex: 0
        }, {
            columnIndex: 0,
            index: 2,
            lexeme: 'b',
            lineIndex: 1
        }, {
            columnIndex: 1,
            index: 3,
            lexeme: '\n',
            lineIndex: 1
        }, {
            columnIndex: 0,
            index: 4,
            lexeme: 'c',
            lineIndex: 2
        }]);
    });
});
