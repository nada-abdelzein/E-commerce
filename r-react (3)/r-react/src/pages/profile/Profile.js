import React ,{ useState, useEffect }from "react";
import "./Profile.css";
import axios from "axios";
import { getAuthUser } from "../../helper/Storage";


const profile = () => {
    const auth = getAuthUser();
    const [profile, setprofile] = useState({
      loading: true,
      results: [],
      err: null,

    });
  

    useEffect(() => {
      setprofile({ ...profile, loading: true });
      axios
        .get("http://localhost:1000/auth/showprofile",{
          headers: {
            token: auth.token,
          },
        })
        .then((resp) => {
          setprofile({ ...profile, results: resp.data, loading: false, err: null });
        })
        .catch((err) => {
          setprofile({
            ...profile,
            loading: false,
            err: " something went wrong, please try again later ! ",
          });
        });
    }, []);
    return (
       <>
       <div className="allfav">
       <div className="cardfav">
        <div className="cardfav-body">
        {profile.results.map((profile) => (
            <div key={profile.id}>
              <p>Name: {profile.name}</p>
              <p>Email: {profile.email}</p>
              <p>Phone: {profile.phone}</p>
            </div>
          ))}
        </div>

      </div>
      </div>
       </>
    );
};

export default profile;
