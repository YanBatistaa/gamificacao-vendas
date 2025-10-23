#!/bin/bash

echo "Verificando arquivos necessários..."

files=(
  "src/main.ts"
  "src/app.module.ts"
  "src/prisma/prisma.module.ts"
  "src/prisma/prisma.service.ts"
  "src/auth/auth.module.ts"
  "src/auth/auth.service.ts"
  "src/auth/auth.controller.ts"
  "src/auth/jwt.strategy.ts"
  "src/users/users.module.ts"
  "src/users/users.service.ts"
  "src/users/users.controller.ts"
  "src/gamification/gamification.module.ts"
  "src/gamification/gamification.service.ts"
  "src/gamification/gamification.controller.ts"
)

missing=0
for file in "${files[@]}"; do
  if [ ! -f "$file" ]; then
    echo "❌ Faltando: $file"
    missing=$((missing + 1))
  else
    echo "✅ OK: $file"
  fi
done

if [ $missing -eq 0 ]; then
  echo "✅ Todos os arquivos estão presentes!"
else
  echo "❌ Faltam $missing arquivo(s)"
fi
