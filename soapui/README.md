# SoapUI API tests

This project tests the Express REST API used by the web app. It is not a SOAP
service; SoapUI runs the checks as a Groovy test step.

## Run

1. Start the backend from the repository root:

   ```powershell
   Set-Location .\backand
   npm start
   ```

2. In SoapUI, open `GestionEtudiants-soapui-project.xml`.
3. If the backend is not at `http://localhost:5000`, update the project property
   `baseUrl` to the API root.
4. Run the `Gestion Etudiants API` test suite, or the
   `API workflow and validation` test case.

The test verifies collection response shapes, student/subject/teacher creation,
student updates, required-field and grade-range validation, weighted average
calculation, and deletion. It creates uniquely named records and removes them
at the end. The backend stores data in memory, so a failed run may leave test
records until the backend is restarted.
