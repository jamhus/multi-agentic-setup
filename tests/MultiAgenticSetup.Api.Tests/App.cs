namespace MultiAgenticSetup.Api.Tests;

/// <summary>Starts the API in memory once and shares it between the tests that use it.</summary>
public class App : AppFixture<Program>;
