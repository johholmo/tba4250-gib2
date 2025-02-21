import { Link } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';

function Navbar() {
  return (
    <AppBar position="static" sx={{ backgroundColor: 'lightblue', boxShadow: 'none', paddingY: 1 }}>
      <Container maxWidth="xl">
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          {/* Left Side - "Nytt Utleie" Button */}
          <Button
            component={Link}
            to="/newObject"
            variant="contained"
            sx={{ backgroundColor: 'black', color: 'white', textTransform: 'none' }}
          >
            Nytt Utleie
          </Button>

          {/* Center - DELIO Brand Name (Now a Link to Home) */}
          <Typography
            component={Link}
            to="/"
            variant="h6"
            sx={{
                fontWeight: 700,
                fontSize: '1.5rem',
                color: 'black', // Ensures it's always black
                letterSpacing: '0.2rem',
                position: "absolute",
                left: '50%',
                transform: 'translateX(-50%)',
                textDecoration: 'none', // No underline
                pointerEvents: 'auto', // Keeps it clickable
                cursor: 'pointer', // Ensures it's clickable
                "&:hover": { color: "black" }, // Prevents color change on hover
                "&:visited": { color: "black" }, // Prevents color change after clicking
                "&:active": { color: "black" }, // Ensures no change on click

            }}
            >
            DELIO
            </Typography>


          {/* Right Side - "Logg inn" and "Registrer" Buttons */}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              component={Link}
              to="/login"
              variant="outlined"
              sx={{ borderColor: 'black', color: 'black', textTransform: 'none' }}
            >
              Logg inn
            </Button>
            <Button
              component={Link}
              to="/registerUser"
              variant="contained"
              sx={{ backgroundColor: 'black', color: 'white', textTransform: 'none' }}
            >
              Registrer
            </Button>
          </Box>

        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default Navbar;
