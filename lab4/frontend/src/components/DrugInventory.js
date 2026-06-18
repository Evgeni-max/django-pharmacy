import React from 'react';
import axios from 'axios';
import './DrugInventory.css';

// Классовый компонент для управления запасами лекарств
class DrugInventory extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      inventories: [],
      loading: true,
      showForm: false,
      formData: {
        medication: '',
        quantity: 0,
        minThreshold: 10,
        maxThreshold: 1000,
        location: ''
      },
      editId: null
    };
  }

  componentDidMount() {
    this.fetchInventories();
  }

  fetchInventories = async () => {
    try {
      this.setState({ loading: true });
      const response = await axios.get('/api/inventory');
      this.setState({ inventories: response.data.data });
    } catch (error) {
      console.error('Ошибка загрузки инвентаря:', error);
    } finally {
      this.setState({ loading: false });
    }
  };

  handleInputChange = (e) => {
    const { name, value } = e.target;
    this.setState(prevState => ({
      formData: {
        ...prevState.formData,
        [name]: name === 'quantity' || name === 'minThreshold' || name === 'maxThreshold' 
          ? parseInt(value) || 0 
          : value
      }
    }));
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (this.state.editId) {
        await axios.put(`/api/inventory/${this.state.editId}`, this.state.formData);
      } else {
        await axios.post('/api/inventory', this.state.formData);
      }
      this.setState({
        showForm: false,
        formData: {
          medication: '',
          quantity: 0,
          minThreshold: 10,
          maxThreshold: 1000,
          location: ''
        },
        editId: null
      });
      this.fetchInventories();
    } catch (error) {
      console.error('Ошибка сохранения инвентаря:', error);
      alert('Ошибка сохранения');
    }
  };

  handleEdit = (inventory) => {
    this.setState({
      formData: {
        medication: inventory.medication._id || inventory.medication,
        quantity: inventory.quantity,
        minThreshold: inventory.minThreshold,
        maxThreshold: inventory.maxThreshold,
        location: inventory.location
      },
      editId: inventory._id,
      showForm: true
    });
  };

  handleDelete = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить этот элемент инвентаря?')) {
      try {
        await axios.delete(`/api/inventory/${id}`);
        this.fetchInventories();
      } catch (error) {
        console.error('Ошибка удаления:', error);
      }
    }
  };

  handleToggleForm = () => {
    this.setState(prevState => ({
      showForm: !prevState.showForm,
      formData: prevState.showForm ? {
        medication: '',
        quantity: 0,
        minThreshold: 10,
        maxThreshold: 1000,
        location: ''
      } : prevState.formData,
      editId: prevState.showForm ? null : prevState.editId
    }));
  };

  getStatusClass = (inventory) => {
    if (inventory.quantity === 0) return 'status-out';
    if (inventory.quantity <= inventory.minThreshold) return 'status-low';
    if (inventory.quantity >= inventory.maxThreshold) return 'status-over';
    return 'status-normal';
  };

  getStatusLabel = (inventory) => {
    if (inventory.quantity === 0) return 'Нет в наличии';
    if (inventory.quantity <= inventory.minThreshold) return 'Низкий запас';
    if (inventory.quantity >= inventory.maxThreshold) return 'Избыток';
    return 'Норма';
  };

  render() {
    const { inventories, loading, showForm, formData } = this.state;

    return (
      <div className="drug-inventory">
        <div className="inventory-header">
          <h1 className="inventory-title">Управление запасами</h1>
          <button
            onClick={this.handleToggleForm}
            className="add-button"
          >
            {showForm ? 'Отмена' : 'Добавить'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={this.handleSubmit} className="inventory-form">
            <h2>{this.state.editId ? 'Редактировать' : 'Новый элемент'}</h2>
            
            <div className="form-group">
              <label>ID лекарства:</label>
              <input
                type="text"
                name="medication"
                value={formData.medication}
                onChange={this.handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Количество:</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={this.handleInputChange}
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label>Минимальный порог:</label>
              <input
                type="number"
                name="minThreshold"
                value={formData.minThreshold}
                onChange={this.handleInputChange}
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label>Максимальный порог:</label>
              <input
                type="number"
                name="maxThreshold"
                value={formData.maxThreshold}
                onChange={this.handleInputChange}
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label>Местоположение:</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={this.handleInputChange}
                required
              />
            </div>

            <button type="submit" className="submit-button">
              {this.state.editId ? 'Сохранить' : 'Создать'}
            </button>
          </form>
        )}

        {loading ? (
          <div className="loading">Загрузка...</div>
        ) : inventories.length === 0 ? (
          <div className="no-results">Инвентарь пуст</div>
        ) : (
          <div className="inventory-table">
            <table>
              <thead>
                <tr>
                  <th>Лекарство</th>
                  <th>Количество</th>
                  <th>Статус</th>
                  <th>Местоположение</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {inventories.map((inventory) => (
                  <tr key={inventory._id}>
                    <td>{inventory.medication?.name || inventory.medication}</td>
                    <td>{inventory.quantity}</td>
                    <td>
                      <span className={`status-badge ${this.getStatusClass(inventory)}`}>
                        {this.getStatusLabel(inventory)}
                      </span>
                    </td>
                    <td>{inventory.location}</td>
                    <td>
                      <button
                        onClick={() => this.handleEdit(inventory)}
                        className="edit-button"
                      >
                        Редактировать
                      </button>
                      <button
                        onClick={() => this.handleDelete(inventory._id)}
                        className="delete-button"
                      >
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }
}

export default DrugInventory;

