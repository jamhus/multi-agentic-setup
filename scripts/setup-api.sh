#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")/../api"
dotnet add package FastEndpoints
dotnet add package FastEndpoints.OpenApi
dotnet restore
