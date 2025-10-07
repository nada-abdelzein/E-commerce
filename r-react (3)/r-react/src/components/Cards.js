import React, { useState, useEffect } from "react";
import "../style/Cards.css";
import { Link } from "react-router-dom";
import axios from "axios";
import Alert from "react-bootstrap/Alert";

const Cards = () => {
  const [category, setCategory] = useState({
    loading: true,
    results: [],
    err: null,
  });

  useEffect(() => {
    axios
      .get("http://localhost:1000/category/showcategory")
      .then((resp) => {
        setCategory({
          ...category,
          results: resp.data,
          loading: false,
          err: null,
        });
      })
      .catch((err) => {
        setCategory({
          ...category,
          loading: false,
          err: "Something went wrong, please try again later!",
        });
      });
  }, []); // Empty dependency array to run effect only once on mount

  return (
    <div className="container">
      {category.results.map((category) => (
        <div className="card-container" key={category.id}>
          <div className="card-title">
            <h3>{category.name}</h3>
          </div>
          <div className="image-container">
            <img src={category.image_url} alt="women" />
          </div>
          <p>{category.description}</p>
          <div className="button">
            <button>
              <Link to={"/" + category.id}>Shop Now</Link>
            </button>
          </div>
        </div>
      ))}
      {category.loading === false && category.err != null && (
        <Alert variant="danger" className="p-2">
          {category.err}
        </Alert>
      )}
      {category.loading === false &&
        category.err == null &&
        category.results.length === 0 && (
          <Alert variant="info" className="p-2">
            No categories available. Please try again later!
          </Alert>
        )}
    </div>
  );
};

export default Cards;
