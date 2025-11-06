<?php
$conn = mysqli_connect("mysql", "appuser", "apppass", "customer_manager");
// $conn = mysqli_connect("localhost", "root", "", "customer-manager");
if (!$conn) die("Connessione fallita");

$q = isset($_GET['q']) ? trim($_GET['q']) : '';
$sql = "SELECT * FROM customer";
if ($q !== '') {
  $safe = mysqli_real_escape_string($conn, $q);
  $sql .= " WHERE first_name LIKE '%$safe%' OR last_name LIKE '%$safe%' OR email LIKE '%$safe%' OR phone LIKE '%$safe%'";
}
$sql .= " ORDER BY id DESC";
$result = mysqli_query($conn, $sql);

header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename=clienti.csv');
$output = fopen('php://output', 'w');
fputcsv($output, ['ID','Nome','Cognome','Email','Telefono','P.IVA','Creato il']);
while ($row = mysqli_fetch_assoc($result)) {
  fputcsv($output, [
    $row['id'],
    $row['first_name'],
    $row['last_name'],
    $row['email'],
    $row['phone'],
    $row['vat_number'],
    $row['created_at']
  ]);
}
fclose($output);
exit;
