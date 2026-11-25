param([switch]$BuildOnly, [int]$Port = 8080)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$mavenCommand = Get-Command mvn -ErrorAction SilentlyContinue
if ($mavenCommand) {
    $mavenExecutable = $mavenCommand.Source
} else {
    $toolsDirectory = Join-Path $projectRoot '.tools'
    $mavenExecutable = Join-Path $toolsDirectory 'apache-maven-3.9.9/bin/mvn.cmd'
    if (-not (Test-Path -LiteralPath $mavenExecutable)) {
        New-Item -ItemType Directory -Force -Path $toolsDirectory | Out-Null
        $archive = Join-Path $toolsDirectory 'apache-maven-3.9.9-bin.zip'
        $url = 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip'
        Write-Host 'Descargando Maven desde Maven Central...'
        Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $archive
        $checksum = (Invoke-WebRequest -UseBasicParsing -Uri ($url + '.sha512')).Content.Trim().Split(' ')[0]
        if ((Get-FileHash -Algorithm SHA512 -LiteralPath $archive).Hash -ne $checksum) { throw 'La descarga de Maven no coincide con su SHA512.' }
        Expand-Archive -LiteralPath $archive -DestinationPath $toolsDirectory -Force
    }
}
Push-Location $projectRoot
try {
    & $mavenExecutable -B -q package
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo compilar el backend.' }
    if (-not $BuildOnly) {
        & java '-Dfile.encoding=UTF-8' -jar target/melodix-1.0-SNAPSHOT.jar $Port
        if ($LASTEXITCODE -ne 0) { throw 'El servidor Java termino con error. Comprueba si el puerto esta ocupado.' }
    }
} finally { Pop-Location }
