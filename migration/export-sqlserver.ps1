# Exports the old SQL Server data to JSON files so they can be imported into MongoDB Atlas.
# Run in Windows PowerShell on the PC that has SQL Server:
#
#   cd "<project folder>\mern\migration"
#   powershell -ExecutionPolicy Bypass -File .\export-sqlserver.ps1
#
# Output: .\export\Contents.json, Submissions.json, SiteSettings.json, Users.json
# Users.json contains password HASHES (not passwords). Do not share or commit the export folder.

param(
  [string]$Server = "ROMAN_MAHARJAN\SQLEXPRESS",
  [string]$Database = "AananditCharity"
)

$ErrorActionPreference = "Stop"
$outDir = Join-Path $PSScriptRoot "export"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$connectionString = "Server=$Server;Database=$Database;Integrated Security=True;TrustServerCertificate=True"
$connection = New-Object System.Data.SqlClient.SqlConnection $connectionString
$connection.Open()

function Export-Query([string]$name, [string]$sql) {
  $command = $connection.CreateCommand()
  $command.CommandText = $sql
  $reader = $command.ExecuteReader()
  $rows = New-Object System.Collections.ArrayList
  while ($reader.Read()) {
    $row = [ordered]@{}
    for ($i = 0; $i -lt $reader.FieldCount; $i++) {
      $value = $reader.GetValue($i)
      if ($value -is [System.DBNull]) { $value = $null }
      elseif ($value -is [DateTime]) { $value = $value.ToString("o") }
      elseif ($value -is [DateTimeOffset]) { $value = $value.UtcDateTime.ToString("o") }
      elseif ($value -is [TimeSpan]) { $value = $value.ToString("hh\:mm\:ss") }
      elseif ($value -is [decimal]) { $value = [double]$value }
      $row[$reader.GetName($i)] = $value
    }
    [void]$rows.Add([pscustomobject]$row)
  }
  $reader.Close()
  $json = ConvertTo-Json -InputObject @($rows) -Depth 4
  [System.IO.File]::WriteAllText((Join-Path $outDir "$name.json"), $json, (New-Object System.Text.UTF8Encoding $false))
  Write-Host ("{0,-12} {1} rows" -f $name, $rows.Count)
}

Export-Query "Contents" "SELECT * FROM Contents"
Export-Query "Submissions" "SELECT * FROM Submissions"
Export-Query "SiteSettings" "SELECT * FROM SiteSettings"
Export-Query "Users" @"
SELECT u.Id, u.Email, u.UserName, u.PasswordHash, u.LockoutEnd,
  STUFF((SELECT ',' + r.Name FROM AspNetUserRoles ur JOIN AspNetRoles r ON r.Id = ur.RoleId
         WHERE ur.UserId = u.Id FOR XML PATH('')), 1, 1, '') AS Roles
FROM AspNetUsers u
"@

$connection.Close()
Write-Host "Done. Files written to $outDir"
Write-Host "Next: cd ..\server ; npm run import-sql"
