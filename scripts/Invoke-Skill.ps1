<#
.SYNOPSIS
PowerShell runner for standalone skill repository fnb-recipe-costing-food-cost.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/fnb-recipe-costing-food-cost'
)

$ErrorActionPreference = 'Stop'
$SkillId = '302'
$SkillSlug = 'fnb-recipe-costing-food-cost'
$RepoUrl = 'https://github.com/vbc-official/fnb-recipe-costing-food-cost.git'

$RequiredInputs = @(
    @{ Field = 'Thành phần & định lượng món'; Detail = 'Danh sách toàn bộ nguyên liệu chính, phụ, gia vị và bao bì mang đi (nếu có) cho 01 phần ăn chuẩn.' },
    @{ Field = 'Bảng giá nhập & quy cách'; Detail = 'Đơn giá mua chưa VAT/có VAT theo từng nhà cung cấp và đơn vị quy đổi (kg, lít, chai, hộp) sang đơn vị dùng trong bếp (gram, ml).' },
    @{ Field = 'Tỷ lệ hao hụt sơ chế (Yield %)'; Detail = 'Tỷ lệ phần ăn được sau khi làm sạch, lột vỏ, lọc xương, cắt tỉa của từng nguyên liệu tươi sống.' },
    @{ Field = 'Mục tiêu Food Cost % & giá bán'; Detail = 'Ngưỡng tỷ lệ giá vốn mục tiêu theo mô hình (ví dụ: 25-32% cho món ăn, 18-25% cho đồ uống) và giá bán dự kiến trên menu.' }
)
$Checklist = @(
    'Bộ thẻ công thức chuẩn (Standard Recipe Card) cho 100% món ăn và đồ uống trên thực đơn.',
    'Bảng tính Recipe Costing tự động quy đổi đơn vị, tính Yield % và cảnh báo khi giá nhập tăng.',
    'Bảng đề xuất giá bán mới kèm phân tích biên lợi nhuận gộp theo từng nhóm món.',
    'Báo cáo đối soát Theoretical vs Actual Food Cost cuối tháng kèm nguyên nhân chênh lệch.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Tính định lượng món ăn (Recipe Costing) và kiểm soát tỷ lệ Food Cost'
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
