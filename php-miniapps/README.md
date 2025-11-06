
🔹 mysqli_connect($servername, $username, $password, $database)
Apre una connessione al database MySQL/MariaDB.
Restituisce un oggetto connessione o false se fallisce.
Esempio:
$conn = mysqli_connect("localhost", "root", "", "customer-manager");

🔹 mysqli_connect_error()
Restituisce il messaggio di errore dell’ultima connessione fallita.
Usato per mostrare perché non si è connesso al database.
if (!$conn) {
  die("Errore: " . mysqli_connect_error());
}

🔹 mysqli_real_escape_string($conn, $string)
Pulisce una stringa da caratteri pericolosi prima di inserirla in SQL.
Previene SQL injection.
$email = mysqli_real_escape_string($conn, $_POST['email']);

🔹 mysqli_query($conn, $sql)
Esegue una query SQL (SELECT, INSERT, UPDATE, DELETE).
Restituisce:
- true per comandi senza risultato (INSERT, UPDATE…)
- un “result set” per SELECT
- false in caso di errore.

$result = mysqli_query($conn, "SELECT * FROM user");

🔹 mysqli_fetch_assoc($result)
Estrae una riga dal risultato come array associativo:
chiave = nome colonna.
$row = mysqli_fetch_assoc($result);
echo $row['email'];

🔹 mysqli_num_rows($result)
Restituisce quante righe ci sono in un risultato di SELECT.
if (mysqli_num_rows($result) == 1) { ... }

🔹 mysqli_error($conn)
Restituisce l’ultimo errore SQL.
Utile per debug.
echo mysqli_error($conn);

🔹 session_start()
Attiva o riprende una sessione PHP.
Serve per usare $_SESSION.
Deve essere chiamata prima di qualsiasi output HTML.
session_start();
$_SESSION['loggedin'] = true;

🔹 $_SESSION
Array globale che conserva dati dell’utente finché la sessione è attiva (es. login).
È salvato su file lato server.
Esempio:
$_SESSION['user_id'] = 5;
echo $_SESSION['user_id'];

🔹 isset() / !isset()
Verifica se una variabile è definita.
!isset() significa “non definita”.
if (!isset($_SESSION['loggedin'])) { ... }

🔹 header("Location: pagina.php")
Reindirizza a un’altra pagina.
Deve essere chiamata prima di inviare output HTML.
header("Location: index.php");
exit;

🔹 die() / exit()
Ferma subito l’esecuzione dello script.
Facoltativamente mostra un messaggio.
die("Connessione fallita");

🔹 htmlspecialchars($string)
Trasforma caratteri speciali (<, >, ", ') in entità HTML.
Serve per evitare XSS quando mostri dati dell’utente nel browser.
echo htmlspecialchars($row['email']);
