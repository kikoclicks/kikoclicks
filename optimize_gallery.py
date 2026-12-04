import os
import json
import re
from collections import defaultdict
from datetime import datetime
from PIL import Image, ImageOps

SOURCE_DIR = "/Volumes/2026/Photos 4 Website (EXP)/Exp 2"
THUMB_DIR = "assets/gallery/thumb"
GRID_DIR = "assets/gallery/grid"
FULL_DIR = "assets/gallery/full"
DATA_FILE = "assets/gallery_data.js"
ALBUMS_FILE = "assets/albums_data.js"

THUMB_SIZE = 420
GRID_MAX_WIDTH = 1200
FULL_MAX_DIM = 2560
THUMB_QUALITY = 78
GRID_QUALITY = 80
FULL_QUALITY = 84


def extract_capture_datetime(img, filepath):
    """Extract DateTimeOriginal (or DateTimeDigitized) from EXIF, falling back to file mtime."""
    try:
        exif = img.getexif()
        dt_str = None
        if exif:
            exif_ifd = exif.get_ifd(0x8769)
            if exif_ifd:
                dt_str = exif_ifd.get(36867) or exif_ifd.get(36868)
            if not dt_str:
                dt_str = exif.get(36867) or exif.get(306)
        if dt_str:
            dt_str = str(dt_str).strip()
            m = re.match(r"(\d{4}):(\d{2}):(\d{2})\s+(\d{2}):(\d{2}):(\d{2})", dt_str)
            if m:
                iso = f"{m.group(1)}-{m.group(2)}-{m.group(3)}T{m.group(4)}:{m.group(5)}:{m.group(6)}"
                ts = int(datetime.fromisoformat(iso).timestamp() * 1000)
                return iso, ts
    except Exception:
        pass

    mtime = os.path.getmtime(filepath)
    iso = datetime.fromtimestamp(mtime).strftime("%Y-%m-%dT%H:%M:%S")
    return iso, int(mtime * 1000)


def resize_to_max(img, max_dim, by_width=False):
    w, h = img.size
    if by_width:
        if w <= max_dim:
            return img.copy()
        new_w = max_dim
        new_h = round(h * (max_dim / w))
        return img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    else:
        if max(w, h) <= max_dim:
            return img.copy()
        if w >= h:
            new_w = max_dim
            new_h = round(h * (max_dim / w))
        else:
            new_h = max_dim
            new_w = round(w * (max_dim / h))
        return img.resize((new_w, new_h), Image.Resampling.LANCZOS)


def main():
    os.makedirs(THUMB_DIR, exist_ok=True)
    os.makedirs(GRID_DIR, exist_ok=True)
    os.makedirs(FULL_DIR, exist_ok=True)

    valid_exts = (".jpg", ".jpeg", ".png", ".webp")
    src_files = []
    for root, _, files in os.walk(SOURCE_DIR):
        for f in sorted(files):
            if not f.startswith(".") and f.lower().endswith(valid_exts):
                src_files.append(os.path.join(root, f))
    src_files.sort()

    print(f"Found {len(src_files)} exported photos in {SOURCE_DIR}")
    items = []
    albums_map = defaultdict(list)

    for idx, src_path in enumerate(src_files, 1):
        filename = os.path.basename(src_path)
        stem = os.path.splitext(filename)[0]
        webp_name = f"{stem}.webp"
        thumb_path = os.path.join(THUMB_DIR, webp_name)
        grid_path = os.path.join(GRID_DIR, webp_name)
        full_path = os.path.join(FULL_DIR, webp_name)

        try:
            src_mtime = os.path.getmtime(src_path)
            all_exist = all(
                os.path.exists(p) and os.path.getmtime(p) >= src_mtime
                for p in (thumb_path, grid_path, full_path)
            )

            with Image.open(src_path) as raw_img:
                date_iso, ts_ms = extract_capture_datetime(raw_img, src_path)

                if all_exist:
                    with Image.open(grid_path) as g_im:
                        gw, gh = g_im.size
                    with Image.open(full_path) as f_im:
                        fw, fh = f_im.size
                else:
                    img = ImageOps.exif_transpose(raw_img)
                    if img.mode != "RGB":
                        img = img.convert("RGB")

                    # Square center-cropped thumbnail for album grid
                    thumb_img = ImageOps.fit(img, (THUMB_SIZE, THUMB_SIZE), method=Image.Resampling.LANCZOS)
                    thumb_img.save(thumb_path, "WEBP", quality=THUMB_QUALITY, method=4)

                    # Grid tier (1200px max width)
                    if not (os.path.exists(grid_path) and os.path.getmtime(grid_path) >= src_mtime):
                        grid_img = resize_to_max(img, GRID_MAX_WIDTH, by_width=True)
                        gw, gh = grid_img.size
                        grid_img.save(grid_path, "WEBP", quality=GRID_QUALITY, method=4)
                    else:
                        with Image.open(grid_path) as g_im:
                            gw, gh = g_im.size

                    # Lightbox full tier (2560px max edge)
                    if not (os.path.exists(full_path) and os.path.getmtime(full_path) >= src_mtime):
                        full_img = resize_to_max(img, FULL_MAX_DIM, by_width=False)
                        fw, fh = full_img.size
                        full_img.save(full_path, "WEBP", quality=FULL_QUALITY, method=4)
                    else:
                        with Image.open(full_path) as f_im:
                            fw, fh = f_im.size

                shoot_date = date_iso[:10]
                item = {
                    "id": idx,
                    "thumb": f"{THUMB_DIR}/{webp_name}",
                    "grid": f"{GRID_DIR}/{webp_name}",
                    "full": f"{FULL_DIR}/{webp_name}",
                    "w": gw,
                    "h": gh,
                    "fw": fw,
                    "fh": fh,
                    "date": date_iso,
                    "shootDate": shoot_date,
                    "ts": ts_ms,
                    "name": stem,
                }
                items.append(item)
                albums_map[shoot_date].append(item)

                if idx % 25 == 0 or idx == len(src_files):
                    print(f"[{idx}/{len(src_files)}] {webp_name} -> album {shoot_date}")

        except Exception as exc:
            print(f"Error on {filename}: {exc}")

    # Build date-based albums sorted newest-first
    albums = []
    for shoot_date in sorted(albums_map.keys(), reverse=True):
        photos = sorted(albums_map[shoot_date], key=lambda x: x["ts"])
        albums.append({
            "date": shoot_date,
            "cover": photos[0]["thumb"],
            "count": len(photos),
            "photos": [
                {
                    "grid": p["grid"],
                    "full": p["full"],
                    "w": p["w"],
                    "h": p["h"],
                }
                for p in photos
            ],
        })

    with open(DATA_FILE, "w", encoding="utf-8") as f:
        f.write(f"window.GALLERY_IMAGES = {json.dumps(items, indent=2)};\n")

    with open(ALBUMS_FILE, "w", encoding="utf-8") as f:
        f.write(f"window.ALBUMS_DATA = {json.dumps(albums, indent=2)};\n")

    print(f"\nDone! {len(items)} photos grouped into {len(albums)} date-based albums.")
    print(f"Saved {ALBUMS_FILE} and {DATA_FILE}.")


if __name__ == "__main__":
    main()
