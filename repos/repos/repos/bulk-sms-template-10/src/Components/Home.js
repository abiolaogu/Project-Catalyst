import React from 'react';
import background from "../Images/officechair.svg";

const Home = () => {
  return (
    <div style={{
      backgroundImage: `url(${background})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      color: 'white',
    }}>
      <div className="container">
        <div className="row">
          <div className="col-md-6">
            <h1 className="mb-4 text-dark">Welcome</h1>
            <form className="d-flex">
              <input
                type="email"
                placeholder="Enter your email"
                className="form-control me-2"
                style={{ maxWidth: '300px' }}
              />
              <button 
                type="submit" 
                className="btn btn-primary"
              >
                Sign Up
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;