
import './App.css'
import { useRentRollStore } from './store/rentRollStore'
import { useKPIStore } from './store/kpiStore'
import { useEffect, useState } from 'react'

function App() {
    const { records, startDate, endDate, fetchRentRollData, addUnit, moveIn} = useRentRollStore()
    const { kpis, monthlyMoveIns, calculateKPIs } = useKPIStore()

    // Add Unit form state
    const [addUnitForm, setAddUnitForm] = useState({
        propertyId: '',
        propertyName: '',
        unitNumber: '',
        startDate: '',
    })

    // Move In form state
    const [moveInForm, setMoveInForm] = useState({
        propertyId: '',
        propertyName: '',
        unitNumber: '',
        moveInDate: '',
        residentId: '',
        residentName: '',
        monthlyRent: '',
    })

    useEffect(() => {
        fetchRentRollData()
    }, [])

    useEffect(() => {
        if (records.length > 0 && startDate && endDate) {
            calculateKPIs(records, startDate, endDate)
        }
    }, [records, startDate, endDate, calculateKPIs])

    // Get unique properties
    const properties = Array.from(new Map(records.map(r => [r.property_id, { id: r.property_id, name: r.property_name }])).values())

   

    // Get available units (no resident) for moveIn - only check the latest record
    const getAvailableUnitsForProperty = (propId: string | number) => {
        const propRecords = records.filter(r => r.property_id === parseInt(propId as string))
        const unitMap = new Map<string, RentRollRecord>()
        
        // Get the latest record for each unit
        propRecords.forEach(r => {
            const existing = unitMap.get(r.unit_number)
            if (!existing || new Date(r.date) > new Date(existing.date)) {
                unitMap.set(r.unit_number, r)
            }
        })
        
        // Return only units where the latest record has no resident
        return Array.from(unitMap.values())
            .filter(r => r.resident_id === null)
            .map(r => r.unit_number)
    }

    const handleAddUnit = () => {
        if (!addUnitForm.propertyId || !addUnitForm.propertyName || !addUnitForm.unitNumber || !addUnitForm.startDate) {
            alert('Please fill all fields')
            return
        }
        addUnit(parseInt(addUnitForm.propertyId), addUnitForm.propertyName, addUnitForm.unitNumber, new Date(addUnitForm.startDate))
        setAddUnitForm({ propertyId: '', propertyName: '', unitNumber: '', startDate: '' })
    }

    const handleMoveIn = () => {
        if (!moveInForm.propertyId || !moveInForm.propertyName || !moveInForm.unitNumber || !moveInForm.moveInDate || !moveInForm.residentId || !moveInForm.residentName || !moveInForm.monthlyRent) {
            alert('Please fill all fields')
            return
        }
        moveIn(parseInt(moveInForm.propertyId), moveInForm.propertyName, moveInForm.unitNumber, new Date(moveInForm.moveInDate), moveInForm.residentId, moveInForm.residentName, parseFloat(moveInForm.monthlyRent))
        setMoveInForm({ propertyId: '', propertyName: '', unitNumber: '', moveInDate: '', residentId: '', residentName: '', monthlyRent: '' })
    }

    // Format date for HTML date input (YYYY-MM-DD)
    const formatDateForInput = (date: Date | string): string => {
        const d = date instanceof Date ? date : new Date(date)
        const year = d.getFullYear()
        const month = String(d.getMonth() + 1).padStart(2, '0')
        const day = String(d.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
    }

    return (
        <div className="container">
            <h1>🏠 Rent Roll Management</h1>
            
            <div className="stats">
                <div className="stat-item">
                    <p>Total Records</p>
                    <p>{records.length}</p>
                </div>
                <div className="stat-item">
                    <p>Properties</p>
                    <p>{properties.length}</p>
                </div>
                <div className="stat-item">
                    <p>Period</p>
                    <p>{new Date(startDate).toLocaleDateString()} - {new Date(endDate).toLocaleDateString()}</p>
                </div>
            </div>
            
            <div className="actions-section">
                <div className="action-form">
                    <h3>➕ Add Unit</h3>
                    <div className="form-group">
                        <label>Property</label>
                        <select value={addUnitForm.propertyId} onChange={(e) => {
                            const propId = e.target.value
                            const prop = properties.find(p => p.id === parseInt(propId))
                            setAddUnitForm({ ...addUnitForm, propertyId: propId, propertyName: prop?.name || '' })
                        }}>
                            <option value="">Select Property</option>
                            {properties.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Unit Number</label>
                        <input type="text" placeholder="e.g., P1-U101" value={addUnitForm.unitNumber} onChange={(e) => setAddUnitForm({ ...addUnitForm, unitNumber: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Start Date</label>
                        <input type="date" value={addUnitForm.startDate} onChange={(e) => setAddUnitForm({ ...addUnitForm, startDate: e.target.value })} min={formatDateForInput(startDate)} max={formatDateForInput(endDate)} />
                    </div>
                    <button onClick={handleAddUnit}>Add Unit</button>
                </div>

                <div className="action-form">
                    <h3>🏡 Move In Resident</h3>
                    <div className="form-group">
                        <label>Property</label>
                        <select value={moveInForm.propertyId} onChange={(e) => {
                            const propId = e.target.value
                            const prop = properties.find(p => p.id === parseInt(propId))
                            setMoveInForm({ ...moveInForm, propertyId: propId, propertyName: prop?.name || '', unitNumber: '' })
                        }}>
                            <option value="">Select Property</option>
                            {properties.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Unit Number</label>
                        <select value={moveInForm.unitNumber} onChange={(e) => setMoveInForm({ ...moveInForm, unitNumber: e.target.value })}>
                            <option value="">Select Unit</option>
                            {moveInForm.propertyId && getAvailableUnitsForProperty(moveInForm.propertyId).map(u => (
                                <option key={u} value={u}>{u}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Move In Date</label>
                        <input type="date" value={moveInForm.moveInDate} onChange={(e) => setMoveInForm({ ...moveInForm, moveInDate: e.target.value })} min={formatDateForInput(startDate)} max={formatDateForInput(endDate)} />
                    </div>
                    <div className="form-group">
                        <label>Resident ID</label>
                        <input type="text" placeholder="e.g., RES001" value={moveInForm.residentId} onChange={(e) => setMoveInForm({ ...moveInForm, residentId: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Resident Name</label>
                        <input type="text" placeholder="John Doe" value={moveInForm.residentName} onChange={(e) => setMoveInForm({ ...moveInForm, residentName: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Monthly Rent</label>
                        <input type="number" placeholder="2500" value={moveInForm.monthlyRent} onChange={(e) => setMoveInForm({ ...moveInForm, monthlyRent: e.target.value })} />
                    </div>
                    <button onClick={handleMoveIn}>Move In</button>
                </div>
            </div>
       
            <div className="kpi-section">
                <h2>📊 KPIs by Property</h2>
                <div className="kpi-grid">
                    {kpis.map((kpi) => (
                        <div key={kpi.property_id} className="kpi-card">
                            <h3>{kpi.property_name}</h3>
                            <p><strong>Average Rent:</strong> <span>${kpi.average_rent.toFixed(2)}</span></p>
                            <p><strong>Occupancy Rate:</strong> <span>{(kpi.occupancy_rate * 100).toFixed(2)}%</span></p>
                            <p><strong>Move-Ins:</strong> <span>{kpi.moveIns}</span></p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="kpi-section">
                <h2>📅 Move-Ins by Month</h2>
                {monthlyMoveIns.length === 0 ? (
                    <p>No move-ins recorded yet</p>
                ) : (
                    <div className="monthly-grid">
                        {monthlyMoveIns.map((item) => (
                            <div key={item.month} className="month-card">
                                <p className="month-label">{new Date(item.month + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}</p>
                                <div className="property-breakdown">
                                    {item.properties.length === 0 ? (
                                        <p className="no-moveins">No move-ins</p>
                                    ) : (
                                        item.properties.map((prop) => (
                                            <p key={prop.property_id} className="prop-count">
                                                <strong>{prop.property_name}:</strong> {prop.count}
                                            </p>
                                        ))
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            
            <div className="data-section">
                <h2>📋 Last 50 Records</h2>
                <pre>
                    {JSON.stringify(records.slice(-50), null, 2)}
                </pre>
            </div>
        </div>
    )
}

export default App
