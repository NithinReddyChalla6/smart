# Dockerfile
# This file contains the instructions for Docker to build your application's image.

# Use an official Python runtime as a parent image
FROM python:3.9-slim

# Install the build tools needed for some Python packages
RUN apt-get update && apt-get install -y gcc

# Set the working directory inside the container
WORKDIR /app

# Copy the requirements file into the container at /app
COPY requirements.txt .

# Install the Python packages
RUN pip install --no-cache-dir -r requirements.txt

# Download the spaCy NLP model as part of the build process
RUN python -m spacy download en_core_web_sm

# Copy the rest of the application code into the container
COPY . .

# Create the directory for file uploads
RUN mkdir -p uploads

# Make port 5000 available to the world outside this container
EXPOSE 5000

# Run the app.py script when the container launches
CMD ["python", "app.py"]