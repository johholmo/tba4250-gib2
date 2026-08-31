import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import { Box } from "@mui/material";
import Home from "./pages/HomePage/home";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Login from "./pages/LoginPage/login";
import RegisterUser from "./pages/RegisterUser/registerUser";
import MyProfile from "./pages/profilePage/myProfile";
import NewObject from "./pages/NewObject/newObject";
import Confirmation from './pages/ConfirmationPage/confirmation';
import ItemDetails from "./pages/ItemDetailsPage/itemDetails";

function App() {
  return (
    <AuthProvider>
    <Router basename={import.meta.env.BASE_URL}>
      {/* Sikrer at footeren alltid er nederst */}
      <Box display="flex" flexDirection="column" minHeight="100vh">
        <Navbar />
        <Box component="main" sx={{ flexGrow: 1 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registerUser" element={<RegisterUser />} />
            <Route path="/profile" element={<MyProfile />} />
            <Route path="/newObject" element={<NewObject />} />
            <Route path="/confirmation" element={<Confirmation />} />
            <Route path="/item/:id" element={<ItemDetails/>} />
          </Routes>
        </Box>
        <Footer />
      </Box>
    </Router>
    </AuthProvider>
  );
}

export default App;




