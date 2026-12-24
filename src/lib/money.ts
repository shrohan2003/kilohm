export const taka = (amount: number) => `${amount < 0 ? '−' : ''}৳${Math.abs(amount).toLocaleString('en-US')}`
