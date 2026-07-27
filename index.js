#!/usr/bin/env node
'use strict';

const { run } = require('./src/cli');

run(process.stdin, process.stdout).catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exitCode = 1;
});