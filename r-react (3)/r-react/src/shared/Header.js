import "../style/Header.css";
import { Link } from "react-router-dom";
import { removeAuthUser, getAuthUser } from "../helper/Storage";
import { useNavigate } from "react-router-dom";
import Nav from "react-bootstrap/Nav";

const Header = () => {
  const navigate = useNavigate();
  const auth = getAuthUser();
  const Logout = () => {
    removeAuthUser();
    navigate("/");
  };

    return <header className="main-header">
        <nav>
        <label class="logo">E-Commerce</label>
            <ul>
            {!auth && (
              <>
            <li>
                <Link to={"/Login"}>Login</Link>
            </li>
            <li>
                <Link to={"/register"}>Register</Link>
            </li>
            </>
            )}
             {/* Admin Routes  */}

             {auth && auth.type === 1 && ( 
              <> 
            <li> 
                <Link to={"/manageP"}>Manage Product</Link> 
            </li> 
            <li> 
                <Link to={"/manageC"}>Manage Category</Link> 
            </li> 
            <li> 
                <Link to={"/manageU"}>Manage User</Link> 
            </li> 
            <li> 
                <Link to={"/showall"}>History</Link> 
            </li> 
            </> 
              )} 
            <li>
                <Link to={"/"}>Home</Link>
            </li>
      
            <li>
            {auth && <Link onClick={Logout}>Logout</Link>}
            </li>
                         {/* Admin Routes  */}

                         {auth && auth.type === 0 && (
              <>
           <li>
                <Link to={"/showAll1"}>History</Link>
            </li>
            <li>
                <Link to={"/profile"}>Profile</Link>
            </li>
                    </>
            )}
            </ul>
            
            
        </nav>
     </header>
};
export default Header;