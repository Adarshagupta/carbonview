#!/bin/bash

# Carbon Credit Marketplace Backend Setup Script
echo "🚀 Setting up Carbon Credit Marketplace Backend..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

echo "✅ Docker detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Copy environment file
if [ ! -f .env ]; then
    echo "📋 Creating environment file..."
    cp env.example .env
    echo "✅ Environment file created. Please update .env with your configuration."
else
    echo "✅ Environment file already exists"
fi

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate

if [ $? -ne 0 ]; then
    echo "❌ Failed to generate Prisma client"
    exit 1
fi

echo "✅ Prisma client generated"

# Start Docker services
echo "🐳 Starting Docker services..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo "❌ Failed to start Docker services"
    exit 1
fi

echo "✅ Docker services started"

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 10

# Push database schema
echo "📊 Setting up database schema..."
npx prisma db push

if [ $? -ne 0 ]; then
    echo "❌ Failed to setup database schema"
    exit 1
fi

echo "✅ Database schema setup complete"

# Create uploads directory
mkdir -p uploads
echo "✅ Uploads directory created"

# Display success message
echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📚 Next steps:"
echo "1. Update .env file with your configuration"
echo "2. Start the development server: npm run start:dev"
echo "3. Access API documentation: http://localhost:3000/api/docs"
echo "4. Access database GUI: http://localhost:5050 (admin@carboncredit.com / admin123)"
echo "5. Access Redis GUI: http://localhost:8081"
echo ""
echo "🔧 Useful commands:"
echo "- npm run start:dev        # Start development server"
echo "- npm run build           # Build for production"
echo "- npm run test            # Run tests"
echo "- npm run prisma:studio   # Open database GUI"
echo "- docker-compose logs     # View Docker logs"
echo ""
echo "Happy coding! 🚀"
