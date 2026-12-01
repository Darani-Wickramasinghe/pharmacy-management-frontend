import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Typography,
} from '@mui/material'
import PrintIcon from '@mui/icons-material/Print'
import { useGetReceiptQuery } from '../services/api'
import { dateTime, errorMessage, money } from '../utils/format'

// Shows the receipt of a completed sale and prints only the receipt
// (see the @media print rules in index.css).
export default function ReceiptDialog({
  saleId,
  onClose,
}: {
  saleId: string | null
  onClose: () => void
}) {
  const { data, isFetching, error } = useGetReceiptQuery(saleId ?? '', {
    skip: !saleId,
  })

  // Items sold from several batches are shown as one line.
  const lines = new Map<
    string,
    { name: string; quantity: number; unitPrice: number; total: number }
  >()
  data?.items.forEach((item) => {
    const key = item.lineGroupId ?? item.saleItemId
    const line = lines.get(key)
    if (line) {
      line.quantity += item.quantity
      line.total += item.totalPrice
    } else {
      lines.set(key, {
        name: item.medicine.medicineName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.totalPrice,
      })
    }
  })

  const payment = data?.payments[0]

  return (
    <Dialog open={Boolean(saleId)} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogContent>
        {isFetching && <CircularProgress />}
        {error && (
          <Typography color="error">{errorMessage(error)}</Typography>
        )}
        {data && (
          <Box id="receipt-print" sx={{ fontFamily: 'monospace' }}>
            <Typography align="center" sx={{ fontWeight: 800 }}>
              PHARMACY IMS
            </Typography>
            <Typography align="center" variant="body2">
              Invoice {data.sale.invoiceNumber}
            </Typography>
            <Typography align="center" variant="body2" gutterBottom>
              {dateTime(data.sale.saleDate)}
            </Typography>
            <Divider sx={{ my: 1 }} />
            {[...lines.values()].map((line, index) => (
              <Box key={index} sx={{ mb: 1 }}>
                <Typography variant="body2">{line.name}</Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">
                    {line.quantity} x {money(line.unitPrice)}
                  </Typography>
                  <Typography variant="body2">{money(line.total)}</Typography>
                </Box>
              </Box>
            ))}
            <Divider sx={{ my: 1 }} />
            <Row label="Subtotal" value={money(data.sale.subtotal)} />
            <Row label="Discount" value={`- ${money(data.sale.discount)}`} />
            <Row label="Tax" value={money(data.sale.tax)} />
            <Row label="TOTAL" value={money(data.sale.totalAmount)} bold />
            {payment && (
              <Row
                label={`Paid (${payment.paymentMethod})`}
                value={money(payment.amount)}
              />
            )}
            <Typography align="center" variant="body2" sx={{ mt: 2 }}>
              Thank you!
            </Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions className="no-print">
        <Button onClick={onClose}>Close</Button>
        <Button
          variant="contained"
          startIcon={<PrintIcon />}
          disabled={!data}
          onClick={() => window.print()}
        >
          Print
        </Button>
      </DialogActions>
    </Dialog>
  )
}

function Row({
  label,
  value,
  bold,
}: {
  label: string
  value: string
  bold?: boolean
}) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
      <Typography variant="body2" sx={{ fontWeight: bold ? 800 : 400 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: bold ? 800 : 400 }}>
        {value}
      </Typography>
    </Box>
  )
}
