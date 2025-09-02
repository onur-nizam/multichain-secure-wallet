#tree -I "node_modules|files"

#!/bin/bash

# Çıktı dosyasının adı
OUTPUT_FILE="combined_code.txt"

# Eklenecek belirli dosyalar (array)
SPECIFIC_FILES=("package.json")  # İstediğin dosyaları buraya ekle

# Ignore edilecek klasörler (array)
IGNORE_DIRS=("node_modules" "dist" ".gitignore")  # İstediğin klasörleri buraya ekle

# Toplanacak dosya uzantıları (array)
FILE_EXTENSIONS=("js" "ts")  # İstediğin uzantıları buraya ekle (noktasız yaz)

# Çıktı dosyasını temizle (varsa)
> "$OUTPUT_FILE"

# Belirli dosyaları ekle
for file in "${SPECIFIC_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "// $file" >> "$OUTPUT_FILE"
        cat "$file" >> "$OUTPUT_FILE"
        echo -e "\n" >> "$OUTPUT_FILE"  # Boşluk ekle
    else
        echo "$file bulunamadı, atlanıyor." >&2
    fi
done

# find komutu için ignore parametrelerini hazırla
FIND_ARGS=()
for dir in "${IGNORE_DIRS[@]}"; do
    FIND_ARGS+=(-not -path "*/$dir/*")
done

# find komutu için dosya uzantılarını hazırla
FIND_EXT=()
COUNT=0
TOTAL_EXT=${#FILE_EXTENSIONS[@]}  # Uzantı sayısını al
if [ "$TOTAL_EXT" -eq 0 ]; then
    echo "Hata: FILE_EXTENSIONS boş, en az bir uzantı belirtilmeli." >&2
    exit 1
fi
for ext in "${FILE_EXTENSIONS[@]}"; do
    FIND_EXT+=(-name "*.$ext")
    COUNT=$((COUNT + 1))
    if [ "$COUNT" -lt "$TOTAL_EXT" ]; then
        FIND_EXT+=(-o)
    fi
done

# find komutunu çalıştır
find . -type f "${FIND_ARGS[@]}" \( "${FIND_EXT[@]}" \) -print | while read -r file; do
    echo "// $file" >> "$OUTPUT_FILE"
    cat "$file" >> "$OUTPUT_FILE"
    echo -e "\n" >> "$OUTPUT_FILE"
done

echo "İşlem tamamlandı. Çıktı dosyası: $OUTPUT_FILE"