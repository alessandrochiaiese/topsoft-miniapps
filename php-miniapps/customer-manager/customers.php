<?php
$servername = "localhost"; //"mysql"; //
$username = "root"; //"appuser"; //
$password = ""; //"apppass";
$database = "customer_manager";
$conn = mysqli_connect($servername, $username, $password, $database);
if (!$conn) die("Connessione fallita: " . mysqli_connect_error());

session_start();
if (!isset($_SESSION['loggedin']) || $_SESSION['loggedin'] != true) {
  header("location: login.php");
  exit;
}

$q = isset($_GET['q']) ? trim($_GET['q']) : '';
$sql = "SELECT * FROM customer";
if ($q !== '') {
  $safe = mysqli_real_escape_string($conn, $q);
  $sql .= " WHERE first_name LIKE '%$safe%' OR last_name LIKE '%$safe%' OR email LIKE '%$safe%' OR phone LIKE '%$safe%'";
}
$sql .= " ORDER BY id DESC";
$result = mysqli_query($conn, $sql);
?>
<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
  <title>Gestione Clienti</title>
</head>
<body>
<div class="container my-4">
  <div class="d-flex justify-content-between align-items-center mb-4">
    <h2>Gestione Clienti</h2>
    <a href="logout.php" class="btn btn-outline-secondary">Logout</a>
  </div>

  <div class="d-flex align-items-center gap-2 mb-3 flex-wrap">
    <form class="d-flex" action="" method="GET">
      <input type="text" name="q" class="form-control" placeholder="Cerca..."
             value="<?php echo htmlspecialchars($q); ?>">
      <button class="btn btn-outline-secondary ms-2" type="submit">🔎 Cerca</button>
    </form>
    <?php if ($q !== ''): ?>
      <a class="btn btn-outline-success" href="export.php?q=<?php echo urlencode($q); ?>">⬇️ CSV</a>
    <?php endif; ?>
    <a href="create_customer.php" class="btn btn-primary">➕ Nuovo Cliente</a>
  </div>

  <table class="table table-striped table-hover">
    <thead class="table-dark">
    <tr>
      <th>ID</th>
      <th>Nome</th>
      <th>Cognome</th>
      <th>Email</th>
      <th>Telefono</th>
      <th>Azioni</th>
    </tr>
    </thead>
    <tbody>
    <?php if (mysqli_num_rows($result) > 0): ?>
      <?php while ($row = mysqli_fetch_assoc($result)): ?>
        <tr>
          <td><?php echo $row['id']; ?></td>
          <td><?php echo htmlspecialchars($row['first_name']); ?></td>
          <td><?php echo htmlspecialchars($row['last_name']); ?></td>
          <td><?php echo htmlspecialchars($row['email']); ?></td>
          <td><?php echo htmlspecialchars($row['phone']); ?></td>
          <td>
            <a href="customer_view.php?id=<?php echo $row['id']; ?>" class="btn btn-sm btn-info text-white me-2">ℹ️</a>
            <a href="customer_edit.php?id=<?php echo $row['id']; ?>" class="btn btn-sm btn-warning me-2">✏️</a>
            <a href="customer_delete.php?id=<?php echo $row['id']; ?>" class="btn btn-sm btn-danger"
               onclick="return confirm('Eliminare <?php echo htmlspecialchars($row['first_name'].' '.$row['last_name']); ?>?');">🗑️</a>
          </td>
        </tr>
      <?php endwhile; ?>
    <?php else: ?>
      <tr><td colspan="6" class="text-center">Nessun cliente trovato.</td></tr>
    <?php endif; ?>
    </tbody>
  </table>
</div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
