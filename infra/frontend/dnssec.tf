# ─────────────────────────────────────────────────────────────────────────────
# DNSSEC: firma las respuestas de DNS de renbotia.com para que nadie pueda
# falsificarlas (envenenamiento de caché). Route 53 firma con una llave en KMS.
#
# Se activa en DOS partes (ver GUIA.md, sección "DNSSEC"):
#   1) `terraform apply`: Route 53 empieza a firmar. Todavía no cambia nada para
#      nadie: sin el registro DS en el registro de .com, los resolutores no exigen
#      la firma.
#   2) Copiar el DS (outputs dnssec_*) en Squarespace → DNSSEC. Desde ahí se exige.
#
# Para APAGARLO: primero quitar el DS en Squarespace, esperar 48 h, y solo
# entonces borrar este archivo y aplicar. Al revés, el dominio deja de resolver.
# Costo: la llave de KMS cuesta ~1 USD al mes.
# ─────────────────────────────────────────────────────────────────────────────

data "aws_caller_identity" "current" {}

# Llave asimétrica (ECC P-256) que exige Route 53 para DNSSEC. Debe estar en
# us-east-1 (la región del proveedor en versions.tf).
resource "aws_kms_key" "dnssec" {
  description              = "DNSSEC de renbotia.com (Route 53)"
  customer_master_key_spec = "ECC_NIST_P256"
  key_usage                = "SIGN_VERIFY"
  deletion_window_in_days  = 7

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "Route53DNSSECFirma"
        Effect    = "Allow"
        Principal = { Service = "dnssec-route53.amazonaws.com" }
        Action    = ["kms:DescribeKey", "kms:GetPublicKey", "kms:Sign"]
        Resource  = "*"
        Condition = {
          StringEquals = { "aws:SourceAccount" = data.aws_caller_identity.current.account_id }
          ArnLike      = { "aws:SourceArn" = "arn:aws:route53:::hostedzone/*" }
        }
      },
      {
        Sid       = "Route53DNSSECGrant"
        Effect    = "Allow"
        Principal = { Service = "dnssec-route53.amazonaws.com" }
        Action    = "kms:CreateGrant"
        Resource  = "*"
        Condition = { Bool = { "kms:GrantIsForAWSResource" = true } }
      },
      {
        # Sin esto, ni tu propia cuenta podría administrar la llave.
        Sid       = "AdministracionDeLaCuenta"
        Effect    = "Allow"
        Principal = { AWS = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:root" }
        Action    = "kms:*"
        Resource  = "*"
      },
    ]
  })
}

resource "aws_kms_alias" "dnssec" {
  name          = "alias/renbotia-dnssec"
  target_key_id = aws_kms_key.dnssec.key_id
}

# Llave de firma de la zona (KSK), respaldada por la llave de KMS.
resource "aws_route53_key_signing_key" "main" {
  hosted_zone_id             = aws_route53_zone.main.id
  key_management_service_arn = aws_kms_key.dnssec.arn
  name                       = "renbotia"
}

resource "aws_route53_hosted_zone_dnssec" "main" {
  depends_on     = [aws_route53_key_signing_key.main]
  hosted_zone_id = aws_route53_key_signing_key.main.hosted_zone_id
}

# Datos para el paso 2 (Squarespace → Dominios → renbotia.com → DNSSEC → agregar registro DS).
output "dnssec_key_tag" {
  description = "Key tag (etiqueta de clave) del registro DS"
  value       = aws_route53_key_signing_key.main.key_tag
}
output "dnssec_algorithm" {
  description = "Algoritmo del registro DS (13 = ECDSAP256SHA256)"
  value       = aws_route53_key_signing_key.main.signing_algorithm_type
}
output "dnssec_digest_type" {
  description = "Tipo de digest del registro DS (2 = SHA-256)"
  value       = aws_route53_key_signing_key.main.digest_algorithm_type
}
output "dnssec_digest" {
  description = "Digest del registro DS"
  value       = aws_route53_key_signing_key.main.digest_value
}
