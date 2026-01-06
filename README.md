# 🔍 FindMate - Smart Lost & Found Platform

**FindMate** is a modern, full-stack web application designed to streamline the process of reconnecting users with their lost belongings. Unlike traditional lost-and-found boards, FindMate utilizes a **Vector-Based Match Engine** to automatically detect similarities between "Lost" and "Found" item reports.

## 🚀 Key Features

*   **🤖 Smart Matching Algorithm**: Uses a custom local vectorization service (Cosine Similarity) to find matches based on item descriptions, not just keywords.
*   **📱 Responsive Design**: Built with **React** & **Tailwind CSS** for a seamless mobile and desktop experience.
*   **🔒 Secure Authentication**: Robust user management with **JWT** and **BCrypt**.
*   **⚡ Real-Time & Offline-Capable**: The matching logic runs entirely locally without depending on external AI APIs, ensuring privacy and speed.
*   **🖼️ Image Handling**: Integrated photo uploads for accurate item identification.

## 🛠️ Tech Stack

*   **Frontend**: React (Vite), Tailwind CSS, Context API
*   **Backend**: Node.js, Express.js
*   **Database**: MongoDB (Mongoose)
*   **Algorithms**: Custom Vector Hashing & Cosine Similarity

## 🏃‍♂️ Getting Started

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    cd frontend && npm install
    cd ../backend && npm install
    ```
3.  Set up `.env` files in both directories.
4.  Run the development servers:
    *   Backend: `npm run dev`
    *   Frontend: `npm run dev`
