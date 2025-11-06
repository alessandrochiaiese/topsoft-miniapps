<?php
// $conn = mysqli_connect("mysql", "appuser", "apppass", "customer_manager");
$conn = mysqli_connect("localhost", "root", "", "customer-manager");
if (!$conn) die("Connessione fallita");

$id = intval($_GET['id']);
mysqli_query($conn, "DELETE FROM customer WHERE id=$id");
header("Location: customers.php");
exit;
