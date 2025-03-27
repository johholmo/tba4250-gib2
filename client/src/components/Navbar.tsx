import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../AuthContext';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';


function Navbar() {
  const { user, logout } = useContext(AuthContext)!; // Get user & logout function from AuthContext

  return (
    // Navbar with 3 sections: Left, Center, Right
    <AppBar 
      position="fixed" 
      sx={{ 
          backgroundColor: 'gray',  /* 82ac85 */
          boxShadow: 'none', 
          paddingY: 0.5,
          zIndex: 1200
          }}>
      {/* Container to limit width of Navbar */}
      <Container maxWidth="xl">
        {/* Toolbar to align items in Navbar */}
        <Toolbar 
          sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between' 
          }}>
          {/* Left Side - "Nytt Utleie" Icon (Only Visible if Logged In) */}
          <Box 
            sx={{ width: 150 }}> {/* Keeps space even when Nytt Utleie is hidden */}
            {user && (
              <Button
                component={Link}
                to="/newObject"
                variant="contained"
                sx={{ backgroundColor: 'black', 
                      color: 'white', 
                      textTransform: 'none', 
                      transition: '0.1s', 
                        "&:hover": { 
                          backgroundColor: "#3a3732", 
                          color: "white" 
                        }
                    }}>
                Nytt Utleie
              </Button>
            )}
          </Box>

          {/* Center - DELIO Brand Name (Always Visible) */}
          <Typography
            component={Link}
            to="/"
            variant="h6"
            sx={{
                fontWeight: 700,
                fontSize: '1.5rem',
                color: '#25221e',
                letterSpacing: '0.5rem',
                position: "absolute",
                left: '50%',
                transform: 'translateX(-50%)',
                textDecoration: 'none',
                pointerEvents: 'auto',
                cursor: 'pointer',
                "&:hover": { color: "black" },
                "&:visited": { color: "black" },
                "&:active": { color: "black" },
            }}>
            DELIO
          </Typography>

          {/* Right Side - Always Aligned */}
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', width: 200 }}>
            {user ? (
              <>
                <Button
                  component={Link}
                  to="/profile"
                  variant="outlined"
                  sx={{ borderColor: 'black', 
                        color: 'black', 
                        textTransform: 'none',  
                        transition: '0.1s', 
                        "&:hover": { 
                          borderColor: "#3a3732", 
                          color: "white" 
                        }
                      }}>
                  Min Profil
                </Button>
                <Button
                  component={Link}
                  to="/"
                  onClick={logout}
                  variant="contained"
                  sx={{ backgroundColor: 'black', 
                        color: 'white', 
                        textTransform: 'none', 
                        transition: '0.1s', 
                        "&:hover": { 
                          backgroundColor: "#3a3732",
                        }
                      }}>
                  Logg ut
                </Button>
              </>
            ) : (
              <>
                <Button
                  component={Link}
                  to="/login"
                  variant="outlined"
                  sx={{ borderColor: '#25221e', 
                        color: 'black', 
                        textTransform: 'none', 
                        transition: '0.1s', 
                        "&:hover": { 
                          borderColor: "#3a3732", 
                          color: "white" 
                        }
                      }}>
                  Logg inn
                </Button>
                <Button
                  component={Link}
                  to="/registerUser"
                  variant="contained"
                  sx={{ backgroundColor: '#25221e', 
                        color: 'white', 
                        textTransform: 'none', 
                        transition: '0.1s', 
                        "&:hover": { 
                          backgroundColor: "#3a3732", 
                          color: "white"
                        }
                      }}>
                  Registrer
                </Button>
              </>
            )}
          </Box>

        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default Navbar;
