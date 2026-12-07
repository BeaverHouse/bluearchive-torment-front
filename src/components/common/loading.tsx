"use client";

import React from "react";

const Loading = () => {
  return (
    <div className="ba-empty h-64 content-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground"></div>
      <p>Loading...</p>
    </div>
  );
};

export default Loading;
