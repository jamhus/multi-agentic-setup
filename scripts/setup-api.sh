#!/usr/bin/env sh
# Upgrades all FastEndpoints packages together, so the API and the tests stay on the same version.
set -eu
cd "$(dirname "$0")/.."
dotnet add api package FastEndpoints
dotnet add api package FastEndpoints.OpenApi
for project in tests/*.Api.Tests; do
  dotnet add "$project" package FastEndpoints.Testing
done
dotnet restore
