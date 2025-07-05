#!/bin/bash

# Script to update toast.error(error.response.data) to use i18n
echo "Updating toast.error messages in /Users/NgoBao/vtos-fe/src/app/ca..."

# Find all TypeScript/TSX files in ca directory
find /Users/NgoBao/vtos-fe/src/app/ca -name "*.tsx" -o -name "*.ts" | while read file; do
    # Check if file contains the pattern we want to replace
    if grep -q "toast\.error(error\.response\.data)" "$file"; then
        echo "Updating: $file"
        # Create backup
        cp "$file" "$file.backup"

        # Replace the pattern
        sed -i '' 's/toast\.error(error\.response\.data);/console.error('\''Error fetching data:'\'', error);\
      toast.error(mes("error.serverInfor"));/g' "$file"

        # Verify the change was made
        if grep -q "mes(\"error\.serverInfor\")" "$file"; then
            echo "✓ Successfully updated: $file"
            rm "$file.backup"
        else
            echo "✗ Failed to update: $file - restoring backup"
            mv "$file.backup" "$file"
        fi
    fi
done

echo "Update complete!"
