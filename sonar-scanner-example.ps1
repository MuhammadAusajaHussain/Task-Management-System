# Example SonarQube Scanner Execution Script for CI / Automated Builds
# Prerequisites: 
# 1. Install Java 17+ (if required by Sonar scanner)
# 2. Install dotnet-sonarscanner globally: dotnet tool install --global dotnet-sonarscanner

$ProjectKey = "TaskManagementSystem"
$SonarHostUrl = "http://localhost:9000" # Or https://sonarcloud.io
$SonarToken = "YOUR_SONAR_TOKEN_HERE"
$SolutionPath = "backend\TaskManagement.API\TaskManagement.API.sln"

Write-Host "--- 1. Begin SonarQube Analysis ---"
dotnet sonarscanner begin /k:"$ProjectKey" /d:sonar.host.url="$SonarHostUrl" /d:sonar.login="$SonarToken" /d:sonar.cs.vstest.reportsPaths="**/*.trx"

Write-Host "--- 2. Build Solution ---"
dotnet build $SolutionPath

Write-Host "--- 3. Run Unit Tests (Outputting TRX test results) ---"
dotnet test $SolutionPath --logger "trx;LogFileName=test_results.trx" --no-build

Write-Host "--- 4. End SonarQube Analysis and Publish ---"
dotnet sonarscanner end /d:sonar.login="$SonarToken"

Write-Host "Analysis complete. Check your SonarQube server dashboard for results."
