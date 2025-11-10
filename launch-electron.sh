#!/bin/bash
cd "$(dirname "$0")"
open -a "./node_modules/electron/dist/Electron.app" --args "$(pwd)"
