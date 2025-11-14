let map = L.map('map').setView([53.430127, 14.564802], 18);
L.tileLayer.provider('Esri.WorldImagery').addTo(map);
let marker = L.marker([53.430127, 14.564802]).addTo(map);
marker.bindPopup("<strong>Hello!</strong><br>This is a popup.");

document.getElementById("saveButton").addEventListener("click", function() {
    leafletImage(map, function (err, canvas) {
        let rasterMap = document.getElementById("rasterMap");
        let rasterContext = rasterMap.getContext("2d");
        
        rasterMap.width = 600;
        rasterMap.height = 600;

        rasterContext.drawImage(canvas, 0, 0);

        createPuzzlePieces(rasterMap);
    });
});

document.getElementById("getLocation").addEventListener("click", function(event) {
    if (! navigator.geolocation) {
        console.log("No geolocation.");
    }

    navigator.geolocation.getCurrentPosition(position => {
        console.log(position);
        let lat = position.coords.latitude;
        let lon = position.coords.longitude;
        map.setView([lat, lon]);
    }, positionError => {
        console.error(positionError);
    });
});

function createPuzzlePieces(rasterMap) {
    const puzzlePiecesContainer = document.getElementById('puzzlePieces');
    const puzzleBoard = document.getElementById('puzzleBoard');

    puzzlePiecesContainer.innerHTML = '';
    puzzleBoard.innerHTML = '';
    originalPiecePositions = [];

    const rows = 4;
    const cols = 4;
    const pieceWidth = 150;
    const pieceHeight = 150;

    const imageDataURL = rasterMap.toDataURL();
  
    let pieceId = 0;
    let pieces = [];
    
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const piece = document.createElement('div');
            piece.className = 'puzzle-piece';
            piece.draggable = true;
            piece.id = 'puzzle-piece-' + pieceId;

            originalPiecePositions[pieceId] = { row: row, col: col };
            piece.dataset.originalId = pieceId;

            piece.style.backgroundImage = `url(${imageDataURL})`;
            piece.style.backgroundPosition = `-${col * pieceWidth}px -${row * pieceHeight}px`;
            piece.style.backgroundSize = '600px 600px';
            
            pieces.push(piece);
            pieceId++;
        }
    }

    pieces = shuffleArray(pieces);
 
    pieces.forEach(piece => {
        puzzlePiecesContainer.appendChild(piece);
    });

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const slot = document.createElement('div');
            slot.className = 'puzzle-slot';
            slot.dataset.row = row;
            slot.dataset.col = col;
            puzzleBoard.appendChild(slot);
        }
    }

    setupDragAndDrop();
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function setupDragAndDrop() {
    let pieces = document.querySelectorAll('.puzzle-piece');
    for (let piece of pieces) {
        piece.addEventListener("dragstart", function(event) {
            this.style.border = "2px dashed #D8D8FF";
            event.dataTransfer.setData("text", this.id);
        });

        piece.addEventListener("dragend", function(event) {
            this.style.border = "1px solid #ccc";
        });
    }

    let targets = document.querySelectorAll(".puzzle-slot");
    for (let target of targets) {
        target.addEventListener("dragenter", function (event) {
            this.style.border = "2px solid #7FE9D9";
            this.style.backgroundColor = "#f0f8ff";
        });
        target.addEventListener("dragleave", function (event) {
            this.style.border = "1px dashed #999";
            this.style.backgroundColor = "";
        });
        target.addEventListener("dragover", function (event) {
            event.preventDefault();
        });
        target.addEventListener("drop", function (event) {
            let myElement = document.querySelector("#" + event.dataTransfer.getData('text'));

            if (this.children.length === 0) {
                this.appendChild(myElement);
                myElement.style.margin = "0";
                myElement.style.width = "100%";
                myElement.style.height = "100%";
                
                myElement.dataset.currentRow = this.dataset.row;
                myElement.dataset.currentCol = this.dataset.col;

                checkPuzzleSolved();
            }
            
            this.style.border = "1px dashed #999";
            this.style.backgroundColor = "";
        }, false);
    }
}

function checkPuzzleSolved() {
    const puzzleBoard = document.getElementById('puzzleBoard');
    const slots = puzzleBoard.querySelectorAll('.puzzle-slot');
    let allCorrect = true;
    let allFilled = true;

    for (let slot of slots) {
        if (slot.children.length === 0) {
            allFilled = false;
            break;
        }
        
        const piece = slot.children[0];
        const originalId = piece.dataset.originalId;
        const currentRow = parseInt(slot.dataset.row);
        const currentCol = parseInt(slot.dataset.col);
        const originalPosition = originalPiecePositions[originalId];
        
        if (currentRow !== originalPosition.row || currentCol !== originalPosition.col) {
            allCorrect = false;
        }
    }
    
    if (allFilled && allCorrect) {
        showNotification("Gratulacje! Puzzle zostały poprawnie ułożone!");
    }
}

function showNotification(message) {
    if (!("Notification" in window)) {
        alert(message);
        return;
    }

    if (Notification.permission === "granted") {
        console.log("PUZZLE UŁOŻONE POPRAWNIE!");
        new Notification("Puzzle Solved!", { body: message });
    } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                new Notification("Puzzle Solved!", { body: message });
            } else {
                alert(message);
            }
        });
    } else {
        alert(message);
    }
}