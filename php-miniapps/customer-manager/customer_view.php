<?php
$conn = mysqli_connect("mysql", "appuser", "apppass", "customer_manager");
// $conn = mysqli_connect("localhost", "root", "", "customer-manager");
if (!$conn) die("Connessione fallita");

$id = intval($_GET['id']);
$result = mysqli_query($conn, "SELECT * FROM customer WHERE id=$id");
$row = mysqli_fetch_assoc($result);
if (!$row) die("Cliente non trovato");
?>
<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
  <title>Dettaglio Cliente</title>
</head>
<body>
<div class="container my-4">
  <h3>Dettaglio Cliente</h3>
  <ul class="list-group">
    <li class="list-group-item"><strong>Nome:</strong> <?php echo htmlspecialchars($row['first_name']); ?></li>
    <li class="list-group-item"><strong>Cognome:</strong> <?php echo htmlspecialchars($row['last_name']); ?></li>
    <li class="list-group-item"><strong>Email:</strong> <?php echo htmlspecialchars($row['email']); ?></li>
    <li class="list-group-item"><strong>Telefono:</strong> <?php echo htmlspecialchars($row['phone']); ?></li>
    <li class="list-group-item"><strong>P.IVA:</strong> <?php echo htmlspecialchars($row['vat_number']); ?></li>
    <li class="list-group-item"><strong>Creato il:</strong> <?php echo htmlspecialchars($row['created_at']); ?></li>
  </ul>
  <a href="customers.php" class="btn btn-secondary mt-3">Torna</a>
</div>
</body>
</html>
