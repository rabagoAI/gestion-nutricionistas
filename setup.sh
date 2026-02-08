#!/bin/bash

echo "🚀 Configurando Gestor de Nutricionistas..."

# Check if npm is installed
if ! command -v npm &> /dev/null
then
    echo "❌ npm no está instalado"
    echo "Por favor instala npm primero:"
    echo "  sudo apt install npm"
    exit 1
fi

echo "✅ npm encontrado"

# Install dependencies
echo "📦 Instalando dependencias..."
npm install

echo "✅ Dependencias instaladas"

echo ""
echo "🎉 ¡Configuración completada!"
echo ""
echo "Para iniciar el servidor de desarrollo:"
echo "  npm run dev"
echo ""
echo "Credenciales de prueba:"
echo "  Email: nutricionista@test.com"
echo "  Contraseña: demo123"
echo ""
