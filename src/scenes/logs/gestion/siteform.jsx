import { Box, Button, TextField } from "@mui/material";
import { Formik } from "formik";
import * as yup from "yup";
import useMediaQuery from "@mui/material/useMediaQuery";
import Header from "../../../components/layout/Header";

const SiteForm = () => {
  const isNonMobile = useMediaQuery("(min-width:600px)");

  const handleFormSubmit = (values) => {
    console.log(values);
  };

  return (
    <Box m="20px">

      <Formik
        onSubmit={handleFormSubmit}
        initialValues={initialValues}
        validationSchema={checkoutSchema}
      >
        {({
          values,
          errors,
          touched,
          handleBlur,
          handleChange,
          handleSubmit,
        }) => (
          <form onSubmit={handleSubmit}>
            <Box
              display="grid"
              gap="30px"
              gridTemplateColumns="repeat(4, minmax(0, 1fr))"
              sx={{
                "& > div": { gridColumn: isNonMobile ? undefined : "span 4" },
              }}
            >
              <TextField
                fullWidth
                variant="filled"
                type="text"
                label="Nom du log"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.nomLog}
                name="nomLog"
                error={!!touched.nomLog && !!errors.nomLog}
                helperText={touched.nomLog && errors.nomLog}
                sx={{ gridColumn: "span 2" }}
              />
              <TextField
                fullWidth
                variant="filled"
                type="text"
                label="Type du log"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.typeLog}
                name="typeLog"
                error={!!touched.typeLog && !!errors.typeLog}
                helperText={touched.typeLog && errors.typeLog}
                sx={{ gridColumn: "span 2" }}
              />
              
              <TextField
                fullWidth
                variant="filled"
                type="text"
                label="Chemin du log"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.lienLog}
                name="lienLog"
                error={!!touched.lienLog && !!errors.lienLog}
                helperText={touched.lienLog && errors.lienLog}
                sx={{ gridColumn: "span 4" }}
              />
              <TextField
                fullWidth
                variant="filled"
                type="date"
                label="Date de création"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.dateLog}
                name="dateLog"
                error={!!touched.dateLog && !!errors.dateLog}
                helperText={touched.dateLog && errors.dateLog}
                sx={{ gridColumn: "span 4" }}
                InputLabelProps={{ shrink: true }}
              />
              
            </Box>
            <Box display="flex" justifyContent="end" mt="20px">
              <Button type="submit" color="secondary" variant="contained">
                Créer 
              </Button>
            </Box>
          </form>
        )}
      </Formik>
    </Box>
  );
};

const checkoutSchema = yup.object().shape({
  nomLog: yup.string().required("Champ obligatoire"),
  typeLog: yup.string().required("Champ obligatoire"),
  lienLog: yup.string().required("Champ obligatoire").url("URL invalide"),
  dateLog: yup.date().required("Champ obligatoire"),
});

const initialValues = {
  nomLog: "",
  typeLog: "",
  lienLog: "",
  dateLog: "",
};

export default SiteForm;