import { Box, Container, Typography } from '@mui/material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: 'lightblue',
        color: 'white',
        paddingY: 2,
        textAlign: 'center',
        marginTop: 'auto',
      }}
    >
      <Container maxWidth="xl">
        <Typography variant="body2">
          &copy; {new Date().getFullYear()} DELIO. Et GIB2 prosjekt.
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;
