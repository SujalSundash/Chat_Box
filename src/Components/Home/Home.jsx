import React from "react";

const Home = () => {
  return (
    <div>
      <nav className="bg-cyan-200 flex justify-between items-center">
        <li>
          <a href="/about">About</a>
        </li>
        <li>
          <a href="/sidebar">SideBar</a>
        </li>
        <li>
          <a href="/home">Home</a>
        </li>
      </nav>
    </div>
  );
};

export default Home;
