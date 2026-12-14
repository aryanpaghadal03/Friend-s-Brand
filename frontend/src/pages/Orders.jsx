import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'

import api from '../services/api'

export default function Orders() {
  const [orders, setOrders] = useState([])
  useEffect(() => { api.get('/orders').then(({ data }) => setOrders(data)).catch(() => setOrders([])) }, [])
  return <section className="mx-auto max-w-5xl px-5 py-14 lg:px-10 lg:py-20"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">Your history</p><h1 className="font-serif text-5xl tracking-[-0.04em]">Orders</h1><div className="mt-10 divide-y divide-[#d6d0c6]">{orders.map((order) => <Link to={`/account/orders/${order.id}`} key={order.id} className="flex items-center justify-between gap-4 py-5"><div><p className="font-serif text-2xl">{order.order_number}</p><p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#6d7d75]">{order.status} · {order.payment_status}</p></div><span className="text-sm">Rs. {Number(order.total_amount).toLocaleString('en-IN')}</span></Link>)}{!orders.length && <p className="py-10 text-sm text-[#6d7d75]">Your order history will appear here.</p>}</div></section>
}
