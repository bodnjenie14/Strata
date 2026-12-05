# Remove the per-user logon scheduled task for the Strata Control helper.
# Tolerant when the task is absent.
$taskName = 'BoDsAiPaNeL'

$out = & schtasks.exe /Delete /TN $taskName /F 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "Scheduled task '$taskName' removed."
} else {
    Write-Host "Scheduled task '$taskName' was not present (nothing to remove)."
}
