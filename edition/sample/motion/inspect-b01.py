"""Read-only B01 sprite preflight. Exit 0 passes, 1 requires review, 2 invalid input."""
import argparse
import sys
from PIL import Image


def inspect(path, tolerance):
    with Image.open(path) as sheet:
        if sheet.format != 'PNG' or sheet.width % 4 or sheet.height % 2:
            raise ValueError("需要寬度整除 4、高度整除 2 的 PNG")
        w, h = sheet.width // 4, sheet.height // 2
        alpha = sheet.convert('RGBA').getchannel('A')
    errors, feet = [], []
    print(f"單格 {w}×{h} px，座標依各格左上角起算，邊框右下界不含。")
    for i in range(8):
        x, y = i % 4 * w, i // 4 * h
        tile = alpha.crop((x, y, x + w, y + h))
        bounds = tile.getbbox()
        if not bounds:
            errors.append(f"格 {i} 全透明")
            continue
        if not tile.histogram()[0]:
            errors.append(f"格 {i} 沒有全透明像素")
        if 0 in bounds[:2] or bounds[2] == w or bounds[3] == h:
            errors.append(f"格 {i} 接觸邊界，請確認裁切或串格")
        # Match the renderer's alpha threshold and ignore isolated stray pixels.
        mask = tile.point(lambda a: 255 if a > 85 else 0)
        rows = [r for r in range(h) if mask.crop((0,r,w,r+1)).histogram()[255] > 4]
        if len(rows) < 2:
            errors.append(f"格 {i} 無法辨識人物")
            continue
        sole = rows[-1]
        feet.append(sole)
        print(f"格 {i} 可見 {bounds} 腳底錨點 ({w*.56:.1f}, {sole})")
    if feet:
        gap = max(feet) - min(feet)
        print(f"腳底落差 {gap} px，容差 {tolerance} px")
        if gap > tolerance:
            errors.append("腳底落差超標")
    for message in errors:
        print(message, file=sys.stderr)
    return int(bool(errors))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", nargs="?", default="B01-walk.png")
    parser.add_argument("--tolerance", type=int, default=2)
    args = parser.parse_args()
    try:
        sys.exit(inspect(args.path, args.tolerance))
    except (OSError, ValueError, Image.DecompressionBombError) as error:
        parser.error(str(error))
