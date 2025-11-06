<?php
$conn = mysqli_connect("mysql", "appuser", "apppass", "customer_manager");
// $conn = mysqli_connect("localhost", "root", "", "customer-manager");
if (!$conn) die("Connessione fallita");

session_start();
if (!isset($_SESSION['loggedin']) || $_SESSION['loggedin'] != true) {
  header("location: login.php");
  exit;
}

$msg = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $first = mysqli_real_escape_string($conn, $_POST['first_name']);
  $last = mysqli_real_escape_string($conn, $_POST['last_name']);
  $email = mysqli_real_escape_string($conn, $_POST['email']);
  $phone = mysqli_real_escape_string($conn, $_POST['phone']);
  $vat = mysqli_real_escape_string($conn, $_POST['vat_number']);
  $created_by = $_SESSION['user_id'] ?? null;

  $sql = "INSERT INTO customer (first_name, last_name, email, phone, vat_number, created_by)
          VALUES ('$first','$last','$email','$phone','$vat',$created_by)";
  if (mysqli_query($conn, $sql)) {
    header("Location: customers.php");
    exit;
  } else {
    $msg = "Errore: " . mysqli_error($conn);
  }
}
?>
<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
  <title>Nuovo Cliente</title>
</head>
<body>
<div class="container my-4">
  <h3>Nuovo Cliente</h3>
  <?php if ($msg): ?><div class="alert alert-danger"><?php echo $msg; ?></div><?php endif; ?>
  <form method="POST">
    <div class="mb-2"><label>Nome</label><input class="form-control" name="first_name" required></div>
    <div class="mb-2"><label>Cognome</label><input class="form-control" name="last_name" required></div>
    <div class="mb-2"><label>Email</label><input class="form-control" name="email" type="email" required></div>
    <div class="mb-2"><label>Telefono</label><input class="form-control" name="phone" required></div>
    <div class="mb-2"><label>P.IVA (facoltativo)</label><input class="form-control" name="vat_number"></div>
    <button class="btn btn-primary">Salva</button>
    <a href="customers.php" class="btn btn-secondary">Annulla</a>
  </form>
</div>
</body>
</html>
