import { Link, useParams, useNavigate } from 'react-router-dom'
import Input from '../components/Input'
import Button from '../components/Button'
import { useEffect, useState } from 'react'
import { getErrorMessage } from '../utils/getErrorMessage'
import { api } from '../api/api'
import { useUserStore } from "../store/useUserStore"
import { useItemStore } from '../store/useItemStore'

const ItemDetail = () => {
    const session = useUserStore(state => state.session)
    const navigate = useNavigate()
    const getItems = useItemStore((state) => state.getItems)

    const { id } = useParams()
    const [item, setItem] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const [bids, setBids] = useState([])





    useEffect(() => {
        api.getItem(id)
            .then((data) => setItem(data))
            .catch((err) => setError(getErrorMessage(err)))
            .finally(() => setIsLoading(false))

            loadBids()
    }, [id])



    const handleBid = async (e) => {
        e.preventDefault()
        setError('')

        const form = e.target
        const amount = Number(form.bidInput.value)

        try {
            await api.createBid({ id, amount })
            form.reset()
            await api.getItem(id)
                .then((data) => setItem(data))
            await api.getItemBids(id)
                .then((data) => setBids(data))
        } catch (err) {
            setError(getErrorMessage(err))
        }
    }

    const loadBids = () => {
        api.getItemBids(id)
            .then((data) => setBids(data))
            .catch ((err) =>
                console.error(err))
    }
        
    
    const handleDelete = async () => {
        try {
            await api.deleteItems(id)
            await getItems()

            navigate("/")
            } catch (err) {
            setError(getErrorMessage(err))
        }
        }


    if (isLoading) return <div className="container">Загрузка...</div>
     const UserItem=session?.user?.id === item.userId

    return (
        <div className="container">
            <Link to={'/'}>← Вернуться к списку товаров</Link>

            <div className="item-detail">
                <div className="item-header" >
                    <div>
                        <img
                            src={item.imageUrl ?? `https://via.placeholder.com/600x400?text=${item.title}`}
                            // src="https://via.placeholder.com/600x400?text=Item"
                            alt="Товар"
                            className="item-image-large"
                        />
                    </div>

                    <div className="item-info">
                        <span className="item-status">Активное</span>

                        <h1 className="item-title-large">{item.title}</h1>

                        <div className="item-seller-info" >
                            <div className="seller-avatar">{item.username.slice(0, 2).toUpperCase()}</div>
                            <div className="seller-details">
                                <div className="seller-name">
                                    {item.username}
                                </div>
                                <div className="seller-date">
                                    {item.createdAt}
                                </div>
                            </div>
                        </div>

                        <div className="item-description-full">
                            {item.description}
                        </div>

                        <div className="price-section">
                            <div className="starting-price">Начальная цена</div>
                            <div className="current-price">{item.price}</div>
                            <div className="highest-bid">
                                Текущая ставка: {item.highestBid ?? 'Ставок нет'}
                            </div>

                            {error && <div className="alert alert-error active">{error}</div>}

                            {UserItem ? (<Button className="btn-delete" onClick={handleDelete}>Удалить товар</Button>):(

                            <form className="bid-form" onSubmit={handleBid} >
                                <Input
                                    type="number"
                                    name="bidInput"
                                    className="bid-input"
                                    placeholder="Введите вашу ставку (мин. стоимость + 1 рубль ₽)"
                                    min={item.highestBid ?? item.price}
                                    step="100"
                                />
                                <Button type="submit" className="btn-bid">
                                    Сделать ставку
                                </Button>
                            </form>
                            )} 
                        </div>
                    </div>
                </div>

                <div className="bids-section">
                    <div className="bids-header">
                        <h2 className="bids-title">История ставок</h2>
                        <span className="bids-count">{bids.length}</span>
                    </div>
    
                    <div className="bids-list">
                {bids.map((bid, index) => (
                            <div key={bid.id || index} className={`bid-item ${index === 0 ? 'highest-bid-item' : ''}`}>            
                                <div className="bid-user">
                                    <div className="bid-avatar">{bid.username.slice(0, 2).toUpperCase()}</div>
                                    <div className="bid-details">
                                        <span className="bid-username">{bid.username}</span>
                                        <span className="bid-time">{new Date(bid.createdAt).toLocaleString("ru-RU")}</span>
                                    </div>
                                   {index === 0 && 
                                    <span className="highest-badge">🏆 Лидирует</span>}
                                </div>
                                <div className="bid-amount">{bid.amount}</div>
                            </div>
                        ))}                  
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ItemDetail
