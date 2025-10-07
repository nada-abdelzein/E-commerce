import React, { useState, useEffect } from "react";
import "./style/ProductList1.css";
import { Link } from "react-router-dom";
import axios from "axios";
import Alert from "react-bootstrap/Alert";
import { useParams } from "react-router-dom";
import { getAuthUser } from "../../helper/Storage";

const ProductCard = () => {
  let { id } = useParams();
  const auth = getAuthUser();
  const [products, setProducts] = useState({
    loading: true,
    results: [],
    err: null,
  });

  useEffect(() => {
    setProducts({ ...products, loading: true });
    axios
      .get("http://localhost:1000/product/showcategory/" + id, {
        headers: {
          token: auth.token,
          "Content-Type": "multipart/form-data",
        },
      })
      .then((resp) => {
        setProducts({ ...products, results: resp.data, loading: false, err: null });
      })
      .catch((err) => {
        setProducts({
          ...products,
          loading: false,
          err: "Something went wrong, please try again later!",
        });
      });
  }, [id, auth.token]);

  return (
    <div className="container3">
      {products.results.map((product) => (
        <div className="card-container1" key={product.id}>
          <div className="card-title1">
            <h3>{product.name}</h3>
          </div>
          <div className="image-container1">
            <img src={product.image_url} alt="women" />
          </div>
          <p>{product.description}</p>
          <p>{product.price} $</p>
          <div className="button">
            <button>
              <Link to={"/product-info/" + product.id}>buy now</Link>
            </button>
          </div>
        </div>
      ))}

      {products.loading === false && products.err != null && (
        <Alert variant="danger" className="p-2">
          {products.err}
        </Alert>
      )}

      {products.loading === false && products.err == null && products.results.length === 0 && (
        <Alert variant="info" className="p-2">
          No products, please try again later!
        </Alert>
      )}
    </div>
  );
};

export default ProductCard;
