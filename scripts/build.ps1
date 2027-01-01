param(
  [string]$Target = "icode.main"
)
$ErrorActionPreference = "Stop"
$env:PATH = "C:\Program Files\LLVM\bin;$env:PATH"
if (-not $env:BLOOD_CC) { $env:BLOOD_CC = "C:\Program Files\LLVM\bin\clang.exe" }
blood build $Target
