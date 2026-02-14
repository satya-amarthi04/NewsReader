#!/bin/bash
# Quick Start Script for NewsReader PWA

echo "🚀 NewsReader PWA - Quick Start"
echo "================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed"
    exit 1
fi

echo "✅ npm found: $(npm --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed"
echo ""

# Build the project
echo "🔨 Building project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

echo "✅ Build successful"
echo ""

# Display next steps
echo "✨ Setup Complete!"
echo ""
echo "📍 Next Steps:"
echo ""
echo "1. Start development server:"
echo "   npm run dev"
echo ""
echo "2. Open in browser:"
echo "   http://localhost:5173"
echo ""
echo "3. Test PWA features:"
echo "   - Open DevTools (F12)"
echo "   - Go to Application tab"
echo "   - Check Service Workers"
echo ""
echo "4. Install as app:"
echo "   - Look for install prompt in address bar"
echo "   - Or use '📲 Install App' button in header"
echo ""
echo "5. Test offline:"
echo "   - DevTools Network > Offline"
echo "   - Browse cached articles"
echo ""
echo "📚 Documentation:"
echo "   - README.md - Full documentation"
echo "   - SETUP_GUIDE.md - Deployment guide"
echo "   - DEVELOPER_GUIDE.md - Developer reference"
echo ""
echo "🎉 Happy coding!"
