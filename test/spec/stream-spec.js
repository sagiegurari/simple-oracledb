'use strict';

const chai = require('chai');
const assert = chai.assert;
const EventEmitter = require('events').EventEmitter;
const Writable = require('stream').Writable;
const stream = require('../../lib/stream');
const utils = require('../helpers/utils');

describe('stream Tests', function () {
    describe('read Tests', function () {
        it('read valid test', function (done) {
            const testStream = new EventEmitter();
            testStream.setEncoding = function (encoding) {
                assert.equal(encoding, 'utf8');
            };

            stream.read(testStream, false, function (error, data) {
                assert.isNull(error);
                assert.equal(data, 'first line\nsecond line, second part.');

                assert.equal(0, testStream.listeners('data').length);
                assert.equal(0, testStream.listeners('end').length);
                assert.equal(0, testStream.listeners('error').length);

                done();
            });

            assert.equal(1, testStream.listeners('data').length);
            assert.equal(1, testStream.listeners('end').length);
            assert.equal(1, testStream.listeners('error').length);

            testStream.emit('data', 'first line\n');
            testStream.emit('data', 'second line');
            testStream.emit('data', ', second part.');
            testStream.emit('end');
            testStream.emit('close');
        });

        it('read error test', function (done) {
            const testStream = new EventEmitter();
            testStream.setEncoding = function (encoding) {
                assert.equal(encoding, 'utf8');
            };

            stream.read(testStream, false, function (error, data) {
                assert.isDefined(error);
                assert.isUndefined(data);

                assert.equal(0, testStream.listeners('data').length);
                assert.equal(0, testStream.listeners('end').length);
                assert.equal(0, testStream.listeners('error').length);

                done();
            });

            assert.equal(1, testStream.listeners('data').length);
            assert.equal(1, testStream.listeners('end').length);
            assert.equal(1, testStream.listeners('error').length);

            testStream.emit('data'); //empty data
            testStream.emit('data', 'first line\n');
            testStream.emit('data', 'second line');
            testStream.emit('data', ', second part.');
            testStream.emit('error', new Error('test'));
        });

        it('read close test', function (done) {
            const testStream = new EventEmitter();
            testStream.setEncoding = function (encoding) {
                assert.equal(encoding, 'utf8');
            };

            stream.read(testStream, false, function (error, data) {
                assert.isNull(error);
                assert.equal(data, 'My Data.');

                assert.equal(0, testStream.listeners('data').length);
                assert.equal(0, testStream.listeners('end').length);
                assert.equal(0, testStream.listeners('error').length);

                done();
            });

            assert.equal(1, testStream.listeners('data').length);
            assert.equal(1, testStream.listeners('end').length);
            assert.equal(1, testStream.listeners('error').length);

            testStream.emit('data', 'My Data.');
            testStream.emit('close');
            testStream.emit('end');
        });
    });

    describe('write Tests', function () {
        it('write string test', function (done) {
            const writable = new EventEmitter();
            writable.end = function (data, encoding, callback) {
                assert.equal(data, 'TEST STRING DATA');
                assert.equal(encoding, 'utf8');
                assert.isFunction(callback);

                callback();
            };

            stream.write(writable, 'TEST STRING DATA', function (error) {
                assert.isUndefined(error);
                assert.equal(1, writable.listeners('error').length);

                done();
            });
        });

        it('write Buffer test', function (done) {
            const writable = new EventEmitter();
            writable.end = function (data, callback) {
                assert.deepEqual(data.toJSON(), (utils.createBuffer('TEST STRING DATA')).toJSON());
                assert.isFunction(callback);

                callback();
            };

            stream.write(writable, utils.createBuffer('TEST STRING DATA'), function (error) {
                assert.isUndefined(error);
                assert.equal(1, writable.listeners('error').length);

                done();
            });
        });

        it('write null data test', function (done) {
            const writable = new EventEmitter();
            writable.end = function () {
                assert.fail();
            };

            stream.write(writable, null, function (error) {
                assert.isUndefined(error);
                assert.equal(0, writable.listeners('error').length);

                done();
            });
        });

        it('write undefined data test', function (done) {
            const writable = new EventEmitter();
            writable.end = function () {
                assert.fail();
            };

            stream.write(writable, undefined, function (error) {
                assert.isUndefined(error);
                assert.equal(0, writable.listeners('error').length);

                done();
            });
        });

        it('write null writable test', function (done) {
            stream.write(null, 'data', function (error) {
                assert.isUndefined(error);

                done();
            });
        });

        it('write undefined writable test', function (done) {
            stream.write(undefined, 'data', function (error) {
                assert.isUndefined(error);

                done();
            });
        });

        it('write error test', function (done) {
            const writable = new EventEmitter();
            writable.end = function () {
                const callback = Array.prototype.pop.call(arguments);
                writable.emit('error', new Error('test'));

                setTimeout(callback, 10);
            };

            stream.write(writable, 'TEST STRING DATA', function (error) {
                assert.isDefined(error);
                assert.equal(error.message, 'test');
                assert.equal(1, writable.listeners('error').length);

                done();
            });
        });

        [true, false].forEach(function (sync) {
            it('write node stream error test, sync: ' + sync, function (done) {
                const writable = new Writable({
                    write: function (chunk, encoding, callback) {
                        const error = new Error('DPI-1040: LOB was already closed');

                        if (sync) {
                            callback(error);
                        } else {
                            setImmediate(callback, error);
                        }
                    }
                });

                stream.write(writable, 'TEST STRING DATA', function (error) {
                    assert.equal(error.message, 'DPI-1040: LOB was already closed');

                    setImmediate(done);
                });
            });
        });

        it('write error after done test', function (done) {
            const writable = new EventEmitter();
            writable.end = function (data, encoding, callback) {
                callback();
            };

            let count = 0;
            stream.write(writable, 'TEST STRING DATA', function (error) {
                assert.isUndefined(error);
                count++;
            });

            writable.emit('error', new Error('test'));

            assert.equal(count, 1);
            done();
        });
    });
});
