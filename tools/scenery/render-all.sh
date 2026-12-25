#!/bin/sh
# The three pictures the site shows, at twice their size on screen or more.
set -e
cd "$(dirname "$0")"
./build/scenery tiffin 920 400
./build/scenery crate 1280 256
./build/scenery empty-crate 800 200
