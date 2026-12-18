<#
.SYNOPSIS
PowerShell runner for standalone skill repository fnb-ota-channel-revenue-mgmt.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/fnb-ota-channel-revenue-mgmt'
)

$ErrorActionPreference = 'Stop'
$SkillId = '312'
$SkillSlug = 'fnb-ota-channel-revenue-mgmt'
$RepoUrl = 'https://github.com/vbc-official/fnb-ota-channel-revenue-mgmt.git'

$RequiredInputs = @(
    @{ Field = 'Cơ cấu hạng phòng & số lượng'; Detail = 'Danh sách chính xác từng hạng phòng (Room Type), số lượng phòng vật lý và các gói giá (Rate Plan: có ăn sáng, không hoàn hủy).' },
    @{ Field = 'Các kênh OTA đang mở bán'; Detail = 'Danh sách các sàn OTA hiện tại, mức hoa hồng từng sàn (thường 15-20%) và hình thức thu tiền (khách trả tại KS hay sàn thu hộ).' },
    @{ Field = 'Công cụ quản lý hiện tại'; Detail = 'Đã sử dụng phần mềm PMS/Channel Manager nào chưa hay đang cập nhật lịch phòng bằng tay/iCal.' },
    @{ Field = 'Tỷ lệ khách từ các kênh'; Detail = 'Tỷ trọng doanh thu từ OTA, khách walk-in, công ty lữ hành (TA) và khách đặt trực tiếp (Direct Booking).' }
)
$Checklist = @(
    'Bảng ánh xạ hạng phòng (Room & Rate Plan Mapping Sheet) đồng nhất trên toàn bộ các kênh OTA.',
    'Bảng tính giá bán OTA bù trừ hoa hồng và kiểm soát giảm giá xếp chồng.',
    'Quy trình xử lý khách No-show, đối soát công nợ OTA và kịch bản xử lý Overbooking khẩn cấp.',
    'Checklist tối ưu điểm Content Score 100% trên Booking.com, Agoda, Airbnb và Traveloka.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Quản trị kênh OTA (Booking, Agoda, Airbnb, Traveloka) tránh trùng phòng'
            Category = 'F&B, Nhà hàng, Khách sạn & Du lịch'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
