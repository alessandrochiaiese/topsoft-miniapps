<?php
// $conn = mysqli_connect("mysql", "appuser", "apppass", "customer_manager");
$conn = mysqli_connect("localhost", "root", "", "customer-manager");
if (!$conn) die("Connessione fallita");

$id = intval($_GET['id']);
$result = mysqli_query($conn, "SELECT * FROM customer WHERE id=$id");
$row = mysqli_fetch_assoc($result);
if (!$row) die("Cliente non trovato");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $first = mysqli_real_escape_string($conn, $_POST['first_name']);
  $last = mysqli_real_escape_string($conn, $_POST['last_name']);
  $email = mysqli_real_escape_string($conn, $_POST['email']);
  $phone = mysqli_real_escape_string($conn, $_POST['phone']);
  $vat = mysqli_real_escape_string($conn, $_POST['vat_number']);

  $sql = "UPDATE customer SET 
          first_name='$first', last_name='$last', email='$email', phone='$phone', vat_number='$vat'
          WHERE id=$id";
  mysqli_query($conn, $sql);
  header("Location: customers.php");
  exit;
}
?>
<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
  <title>Modifica Cliente</title>
</head>
<body>
<div class="container my-4">
  <h3>Modifica Cliente</h3>
  <form method="POST">
    <div class="mb-2"><label>Nome</label><input class="form-control" name="first_name" value="<?php echo htmlspecialchars($row['first_name']); ?>" required></div>
    <div class="mb-2"><label>Cognome</label><input class="form-control" name="last_name" value="<?php echo htmlspecialchars($row['last_name']); ?>" required></div>
    <div class="mb-2"><label>Email</label><input class="form-control" name="email" type="email" value="<?php echo htmlspecialchars($row['email']); ?>" required></div>
    <div class="mb-2"><label>Telefono</label><input class="form-control" name="phone" value="<?php echo htmlspecialchars($row['phone']); ?>" required></div>
    <div class="mb-2"><label>P.IVA</label><input class="form-control" name="vat_number" value="<?php echo htmlspecialchars($row['vat_number']); ?>"></div>
    <button class="btn btn-primary">Aggiorna</button>
    <a href="customers.php" class="btn btn-secondary">Annulla</a>
  </form>
</div>
</body>
</html>
