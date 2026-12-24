param([switch]$Testar, [switch]$Pwa)
$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
    # O ambiente portatil e opcional. Em outro PC use rustup e o MSVC do sistema.
    $base = Join-Path $env:LOCALAPPDATA 'AcordesDev'
    if (Test-Path -LiteralPath "$base\cargo\bin\cargo.exe") {
        $env:CARGO_HOME = "$base\cargo"
        $env:RUSTUP_HOME = "$base\rustup"
        $env:CARGO_TARGET_DIR = "$base\target"
        $vc = "$base\msvc\Contents\VC\Tools\MSVC\14.44.35207"
        $sdk = "$base\c\Include\10.0.26100.0"
        $env:PATH = "$vc\bin\Hostx64\x64;$base\bin\10.0.26100.0\x64;$base\cargo\bin;$base\bin;$env:PATH"
        $env:INCLUDE = "$vc\include;$sdk\um;$sdk\shared;$sdk\ucrt;$sdk\winrt"
        $env:LIB = "$base\c\um\x64;$base\c\ucrt\x64;$vc\lib\x64;$vc\lib\x64\store;$vc\lib\onecore\x64"
        $env:CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER = "$base\rustup\toolchains\stable-x86_64-pc-windows-msvc\lib\rustlib\x86_64-pc-windows-msvc\bin\rust-lld.exe"
        $env:RC = 'rc.exe'
        $env:CARGO_BUILD_JOBS = 9
        $env:NODE_PATH = "$base\web\node_modules"
    }
    if (!$env:CARGO_TARGET_DIR) { $env:CARGO_TARGET_DIR = "$PSScriptRoot\src-tauri\target" }
    if (!(Test-Path 'node_modules\esbuild') -and !(Test-Path "$env:NODE_PATH\esbuild")) {
        npm.cmd ci
        if ($LASTEXITCODE) { throw 'Erro ao instalar dependencias.' }
    }
    # Caminhos curtos e estaveis para os diagnosticos incluidos na distribuicao.
    if (!$env:CARGO_ENCODED_RUSTFLAGS -and !$env:RUSTFLAGS) {
        $cargoHome = if ($env:CARGO_HOME) { $env:CARGO_HOME } else { Join-Path $HOME '.cargo' }
        $env:CARGO_ENCODED_RUSTFLAGS = "--remap-path-prefix=$cargoHome=/cargo" + [char]31 + "--remap-path-prefix=$PSScriptRoot=/love" + [char]31 + "--remap-path-prefix=$env:CARGO_TARGET_DIR=/target"
    }
    $tsc = node -p "require.resolve('typescript/bin/tsc')"
    node $tsc
    if ($LASTEXITCODE) { throw 'Falha na verificacao de tipos.' }
    node build.cjs
    if ($LASTEXITCODE) { throw 'Falha ao gerar a interface ou o WebAssembly.' }
    if ($Pwa) {
        node pwa.cjs
        if ($LASTEXITCODE) { throw 'Falha ao exportar a PWA.' }
        if ($Testar) {
            node tests/pwa.cjs
            if ($LASTEXITCODE) { throw 'Falha no teste offline.' }
            node tests/reorder.cjs
            if ($LASTEXITCODE) { throw 'Falha no teste de toque.' }
        }
        return
    }
    cargo build --locked --release --manifest-path src-tauri/Cargo.toml --bin Love
    if ($LASTEXITCODE) { throw 'Falha ao compilar o aplicativo.' }
    if ($Testar) {
        cargo test --locked --release --manifest-path engine/Cargo.toml
        if ($LASTEXITCODE) { throw 'Falha nos testes do motor.' }
        cargo test --locked --release --manifest-path src-tauri/Cargo.toml --lib
        if ($LASTEXITCODE) { throw 'Falha nos testes do Tauri.' }
        node --test tests/harmony.test.cjs tests/practice.test.cjs tests/theory.test.cjs
        if ($LASTEXITCODE) { throw 'Falha nos testes do WebAssembly.' }
        foreach ($name in 'ui','studio','timeline','maps','microphone') {
            node "tests/$name.cjs"
            if ($LASTEXITCODE) { throw "Falha no teste $name." }
        }
    }
    Copy-Item -LiteralPath "$env:CARGO_TARGET_DIR\release\Love.exe" -Destination "$PSScriptRoot\Love.exe" -Force
    Write-Output "Pronto: $PSScriptRoot\Love.exe"
} finally {
    Pop-Location
}
