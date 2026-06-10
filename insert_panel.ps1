$content = Get-Content 'd:\curricuforge\frontend\src\pages\AcademicViewPage.tsx' -Raw

$old = '              );' + [char]10 + '            })}'  + [char]10 + '          </div>' + [char]10 + '        )}'

$panel = [char]10 + [char]10 + '            {/* Projects and Internships notice */}' + [char]10 +
'            {subjects.some(s => s.type === ''Project'' || s.type === ''Internship'') && (' + [char]10 +
'              <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50/80 p-5">' + [char]10 +
'                <div className="flex items-center gap-2 mb-3">' + [char]10 +
'                  <p className="text-sm font-bold text-gray-700">Projects &amp; Internships</p>' + [char]10 +
'                  <span className="text-xs text-gray-400 italic ml-1">listed in Subject Table, not part of Course Details</span>' + [char]10 +
'                </div>' + [char]10 +
'                <div className="grid sm:grid-cols-2 gap-3">' + [char]10 +
'                  {subjects.filter(s => s.type === ''Project'' || s.type === ''Internship'').map(s => (' + [char]10 +
'                    <div key={s.code} className={`flex items-center gap-3 p-3 rounded-xl border ${s.type === ''Project'' ? ''bg-purple-50 border-purple-100'' : ''bg-orange-50 border-orange-100''}`}>' + [char]10 +
'                      <div className="flex-1 min-w-0">' + [char]10 +
'                        <p className="text-sm font-semibold text-gray-900 truncate">{s.name}</p>' + [char]10 +
'                        <p className="text-xs text-gray-500">{s.code} - {s.credits} Credits</p>' + [char]10 +
'                      </div>' + [char]10 +
'                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${s.type === ''Project'' ? ''bg-purple-100 text-purple-700'' : ''bg-orange-100 text-orange-700''}`}>{s.type}</span>' + [char]10 +
'                    </div>' + [char]10 +
'                  ))}' + [char]10 +
'                </div>' + [char]10 +
'              </div>' + [char]10 +
'            )}'

$new = '              );' + [char]10 + '            })}'  + [char]10 + $panel + [char]10 + '          </div>' + [char]10 + '        )}'

$result = $content.Replace($old, $new)
if ($result -eq $content) {
    Write-Output 'NO CHANGE - pattern not found'
} else {
    [System.IO.File]::WriteAllText('d:\curricuforge\frontend\src\pages\AcademicViewPage.tsx', $result, [System.Text.Encoding]::UTF8)
    Write-Output 'SUCCESS'
}
